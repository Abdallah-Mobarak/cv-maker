import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CvStore } from '../core/cv-store.service';
import { I18nService } from '../core/i18n.service';

@Component({
  selector: 'app-cv-form',
  templateUrl: './cv-form.html',
  styleUrl: './cv-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CvForm {
  readonly store = inject(CvStore);
  readonly i18n = inject(I18nService);

  readonly skillLevels = [0, 1, 2, 3, 4, 5];

  t(key: string): string {
    return this.i18n.t(key);
  }

  val(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const photo = await resizeImage(file, 512);
      this.store.updatePersonal({ photo });
    } catch {
      /* unsupported file — ignore */
    }
  }
}

/** Downscales the photo client-side so localStorage stays small. */
function resizeImage(file: File, maxSize: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('no canvas context'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('cannot load image'));
    };
    img.src = url;
  });
}
