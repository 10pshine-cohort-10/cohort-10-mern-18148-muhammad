import { type FormEvent, useState } from 'react';
import { normalizeUrl } from '../../utils/normalizeUrl';
import Button from '../common/Button';
import Input from '../common/Input';
import Modal from '../common/Modal';

interface LinkDialogProps {
  initialUrl: string;
  canRemove: boolean;
  onSubmit: (href: string) => void;
  onRemove: () => void;
  onClose: () => void;
}

export default function LinkDialog({
  initialUrl,
  canRemove,
  onSubmit,
  onRemove,
  onClose,
}: LinkDialogProps) {
  const [url, setUrl] = useState(initialUrl);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const href = normalizeUrl(url);
    if (href) onSubmit(href);
    else setError('Enter a web address or an email link (mailto:)');
  };

  return (
    <Modal open title="Link" onClose={onClose}>
      <form noValidate onSubmit={handleSubmit}>
        <Input
          label="Address"
          value={url}
          error={error}
          autoFocus
          onChange={(event) => setUrl(event.target.value)}
        />
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          {canRemove && (
            <Button variant="danger" onClick={onRemove}>
              Remove link
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Apply</Button>
        </div>
      </form>
    </Modal>
  );
}
