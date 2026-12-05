import React from 'react';
import { Glass, Modal } from 'glisse';

interface WatcherModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  watcherPath: string;
}

export const WatcherModal: React.FC<WatcherModalProps> = ({ open, onOpenChange, watcherPath }) => {
  return (
    <Modal open={open} onOpenChange={onOpenChange} size="md">
      <Modal.Header>
        <Modal.Title>ربط يدوي احتياطي بالفوتوشوب</Modal.Title>
        <Modal.Close aria-label="إغلاق" />
      </Modal.Header>

      <Modal.Body>
        <div className="watcher-body">
          <p>في حال رغبت بتشغيل قناة المجلد الساخن الاحتياطية:</p>
          <ol className="watcher-steps">
            <li>
              افتح <strong>Adobe Photoshop</strong>
            </li>
            <li>
              اذهب إلى <code>File &gt; Scripts &gt; Browse...</code>
            </li>
            <li>
              اختر هذا الملف:
              <Glass variant="regular" style={{ borderRadius: 12, padding: '8px 12px', marginTop: 8 }}>
                <code className="watcher-path-code">{watcherPath || 'PhotoshopSlave_Watcher.jsx'}</code>
              </Glass>
            </li>
            <li>
              اضغط <strong>Open</strong> وسيتصل البرنامج مباشرة.
            </li>
          </ol>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Modal.Close variant="filled">إغلاق</Modal.Close>
      </Modal.Footer>
    </Modal>
  );
};
