import type { CaseDictionary, ImageRequest, UploadedImageItem } from '@/types/case';

const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const ALLOWED_IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

export interface ImageSlotContext {
  getElementById: (id: string) => HTMLElement | null;
  getCaseData: () => CaseDictionary | null;
  getUploadedImages: () => Record<string, UploadedImageItem>;
  setUploadedImage: (slotId: string, item: UploadedImageItem | null) => void;
  isSkipImages: () => boolean;
  setSkipImages: (skip: boolean) => void;
  esc: (str: unknown) => string;
  targetDisplayName: (target: string) => string;
  copyText: (text: string, label: string, onToast: (msg: string) => void) => void;
  showToast: (msg: string) => void;
}

function extractRecordOrdinal(value: string): number | null {
  const s = String(value || '').trim().toLowerCase();
  const match = s.match(/^(?:record|rec|evidence|case|doc)[_\s-]*0*(\d+)$|^0*(\d+)$/);
  if (!match) return null;
  const num = Number(match[1] ?? match[2]);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function getImagesForTarget(
  caseData: CaseDictionary | null,
  uploadedImages: Record<string, UploadedImageItem>,
  target: string
): Array<ImageRequest & { file: UploadedImageItem | null }> {
  const reqs = caseData?.image_requests || [];
  const normTarget = String(target || '').trim().toLowerCase();

  // Resolve record ordinal if target matches one of caseData.records (by id or number)
  let targetOrdinal = extractRecordOrdinal(normTarget);
  if (caseData?.records) {
    const idx = caseData.records.findIndex(
      (r) => String(r.id || '').trim().toLowerCase() === normTarget
    );
    if (idx !== -1) {
      targetOrdinal = Number(caseData.records[idx].number) || idx + 1;
    }
  }

  return reqs
    .filter((r) => {
      const reqTarget = String(r.target || '').trim().toLowerCase();
      if (reqTarget === normTarget) return true;
      if (targetOrdinal !== null) {
        const reqOrd = extractRecordOrdinal(reqTarget);
        if (reqOrd !== null && reqOrd === targetOrdinal) return true;
      }
      return false;
    })
    .map((r) => ({ ...r, file: uploadedImages[r.id] || r.embedded_image || null }));
}

export function getAllCaseImages(
  caseData: CaseDictionary | null,
  uploadedImages: Record<string, UploadedImageItem>
): Array<ImageRequest & { file: UploadedImageItem | null }> {
  return (caseData?.image_requests || []).map((r) => ({
    ...r,
    file: uploadedImages[r.id] || r.embedded_image || null,
  }));
}

export function updateLaunchButtonState(ctx: ImageSlotContext): void {
  const launchBtn = ctx.getElementById('btn-launch-case') as HTMLButtonElement | null;
  const readinessText = ctx.getElementById('launch-readiness-text');
  if (!launchBtn || !readinessText) return;

  const caseData = ctx.getCaseData();
  const uploadedImages = ctx.getUploadedImages();
  const skipImages = ctx.isSkipImages();

  const reqs = caseData?.image_requests || [];
  const uploadedCount = reqs.filter((r) => Boolean(uploadedImages[r.id] || r.embedded_image)).length;
  const allUploaded = uploadedCount === reqs.length;
  launchBtn.disabled = !(Boolean(caseData) && (allUploaded || skipImages));

  if (!caseData) {
    readinessText.textContent = 'LOAD A VALID DICTIONARY FIRST';
  } else if (reqs.length === 0) {
    readinessText.textContent = 'NO IMAGES REQUESTED · READY TO LAUNCH';
  } else if (allUploaded) {
    readinessText.textContent = `ALL ${reqs.length}/${reqs.length} IMAGES UPLOADED · READY TO LAUNCH`;
  } else if (skipImages) {
    readinessText.textContent = `IMAGE REQUIREMENT DEACTIVATED (${uploadedCount}/${reqs.length} UPLOADED) · READY TO LAUNCH`;
  } else {
    readinessText.textContent = `${uploadedCount}/${reqs.length} IMAGES UPLOADED · UPLOAD ALL OR TOGGLE DEACTIVATE`;
  }
}

export function assignImageFile(slotId: string, file: File, ctx: ImageSlotContext): void {
  if (!file) return;
  if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
    ctx.showToast('SVG files are not allowed. Please upload PNG, JPG, JPEG, or WebP.');
    return;
  }
  if (!ALLOWED_IMAGE_MIME.has(file.type) && !ALLOWED_IMAGE_EXT.test(file.name)) {
    ctx.showToast('Unsupported format. Please use PNG, JPG, JPEG, or WebP.');
    return;
  }

  const prev = ctx.getUploadedImages()[slotId];
  if (prev?.url?.startsWith('blob:')) URL.revokeObjectURL(prev.url);

  const reader = new FileReader();
  reader.onload = () => {
    ctx.setUploadedImage(slotId, {
      url: String(reader.result || ''),
      name: file.name,
      type: file.type || 'image',
    });
    renderImageUploadPanel(ctx);
  };
  reader.onerror = () => {
    ctx.setUploadedImage(slotId, {
      url: URL.createObjectURL(file),
      name: file.name,
      type: file.type || 'image',
    });
    renderImageUploadPanel(ctx);
  };
  reader.readAsDataURL(file);
}

export function renderImageUploadPanel(ctx: ImageSlotContext): void {
  const caseData = ctx.getCaseData();
  const uploadedImages = ctx.getUploadedImages();
  const reqs = caseData?.image_requests || [];
  const listEl = ctx.getElementById('upload-slot-list');
  const noteEl = ctx.getElementById('image-req-note');
  if (!listEl || !noteEl) return;

  if (reqs.length === 0) {
    noteEl.textContent = 'This dictionary did not request any uploaded images. You can launch the case immediately.';
    listEl.innerHTML = '';
    updateLaunchButtonState(ctx);
    return;
  }

  noteEl.textContent = `This dictionary requests ${reqs.length} raster image${reqs.length > 1 ? 's' : ''} (PNG, JPG, JPEG, or WebP) for the Evidence Drawer. Copy each engineered prompt to generate your image, then drop it into its matching slot — all uploaded images appear exclusively in the Evidence Drawer.`;
  listEl.innerHTML = reqs
    .map((req, idx) => {
      const uploaded = uploadedImages[req.id] || req.embedded_image;
      const targetLabel = ctx.targetDisplayName(req.target || 'evidence_drawer');
      return `
        <div class="upload-slot ${uploaded ? 'uploaded' : ''}" data-slot-id="${ctx.esc(req.id)}">
          <div class="slot-head">
            <div>
              <span class="micro-label">SLOT ${idx + 1} OF ${reqs.length}</span>
              <div style="font-weight:600; font-size:14px; margin-top:2px;">${ctx.esc(req.title || 'Case Artifact')}</div>
            </div>
            <span class="slot-badge">${ctx.esc(targetLabel)}</span>
          </div>
          ${req.caption ? `<div style="font-size:12.5px; color:var(--ink-secondary);">${ctx.esc(req.caption)}</div>` : ''}
          ${
            req.image_prompt
              ? `<div class="slot-prompt-box"><div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;"><span class="micro-label">IMAGE GENERATION PROMPT</span><button class="btn btn-paper btn-sm copy-slot-prompt" data-prompt="${ctx.esc(req.image_prompt)}" style="padding:2px 8px; font-size:11px;">Copy</button></div><div>${ctx.esc(req.image_prompt)}</div></div>`
              : ''
          }
          ${
            uploaded
              ? `<div class="slot-preview-wrap"><img src="${uploaded.url}" alt="${ctx.esc(req.title)}" class="slot-thumb" /><div style="flex:1; min-width:0;"><div style="font-size:12.5px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${ctx.esc(uploaded.name)}</div><span class="micro-label" style="color:var(--accent-green);">READY</span></div><button class="btn btn-secondary btn-sm remove-slot-img" data-slot="${ctx.esc(req.id)}">Remove</button></div>`
              : `<label class="dropzone" data-slot="${ctx.esc(req.id)}"><input type="file" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" class="sr-only slot-file-input" data-slot="${ctx.esc(req.id)}" /><strong>Click or drop PNG / JPG / JPEG / WebP</strong><div style="font-size:11.5px; margin-top:2px;">Assigned to: ${ctx.esc(targetLabel)}</div></label>`
          }
        </div>
      `;
    })
    .join('');

  listEl.querySelectorAll<HTMLElement>('.copy-slot-prompt').forEach((btn) =>
    btn.addEventListener('click', () => ctx.copyText(btn.dataset.prompt || '', 'Image prompt', ctx.showToast))
  );
  listEl.querySelectorAll<HTMLInputElement>('.slot-file-input').forEach((input) =>
    input.addEventListener('change', (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file && input.dataset.slot) assignImageFile(input.dataset.slot, file, ctx);
    })
  );
  listEl.querySelectorAll<HTMLElement>('.dropzone').forEach((zone) => {
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('dragover');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file && zone.dataset.slot) assignImageFile(zone.dataset.slot, file, ctx);
    });
  });
  listEl.querySelectorAll<HTMLElement>('.remove-slot-img').forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = btn.dataset.slot;
      if (!id) return;
      const prev = ctx.getUploadedImages()[id];
      if (prev?.url?.startsWith('blob:')) URL.revokeObjectURL(prev.url);
      ctx.setUploadedImage(id, null);
      renderImageUploadPanel(ctx);
    })
  );
  updateLaunchButtonState(ctx);
}
