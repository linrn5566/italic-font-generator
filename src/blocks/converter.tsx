import { m } from '@/paraglide/messages.js';
import { FontConverter } from '@/components/font-converter';

export function Converter() {
  return (
    <section id="styles" className="px-4 pb-16 sm:pb-24">
      <FontConverter
        labels={{
          tabConvert: m['landing.converter.tab_convert'](),
          tabReverse: m['landing.converter.tab_reverse'](),
          inputLabel: m['landing.converter.input_label'](),
          inputPlaceholder: m['landing.converter.input_placeholder'](),
          clear: m['landing.converter.clear'](),
          charCount: (count) => m['landing.converter.char_count']({ count }),
          copyPlain: m['landing.converter.copy_plain'](),
          copied: m['landing.converter.copied'](),
          copyFailed: m['landing.converter.copy_failed'](),
          galleryTitle: m['landing.converter.gallery_title'](),
          galleryHint: m['landing.converter.gallery_hint'](),
          creativeGalleryTitle: m['landing.converter.creative_gallery_title'](),
          creativeGalleryHint: m['landing.converter.creative_gallery_hint'](),
          reverseGalleryTitle: m['landing.converter.reverse_gallery_title'](),
          reverseGalleryHint: m['landing.converter.reverse_gallery_hint'](),
          showMore: (count) => m['landing.converter.show_more']({ count }),
          hide: m['landing.converter.hide'](),
          copyStyle: m['landing.converter.copy_style'](),
          exportImage: m['landing.converter.export_image'](),
          imageDownloaded: m['landing.converter.image_downloaded'](),
          imageExportFailed: m['landing.converter.image_export_failed'](),
          reverseInputLabel: m['landing.converter.reverse_input_label'](),
          reverseInputPlaceholder:
            m['landing.converter.reverse_input_placeholder'](),
        }}
      />
    </section>
  );
}
