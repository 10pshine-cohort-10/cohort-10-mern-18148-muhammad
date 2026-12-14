import { type FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { updateProfile } from '../../api/users.api';
import { useAuth, useCurrentUser } from '../../hooks/useAuth';
import { nameSchema } from '../../schemas/auth.schema';
import { getErrorMessage, getFieldErrors } from '../../utils/getErrorMessage';
import Button from '../common/Button';
import Input from '../common/Input';

export default function EditNameForm() {
  const user = useCurrentUser();
  const { updateUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = nameSchema.safeParse(name);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile({ name: result.data });
      updateUser(updated);
      setName(updated.name);
      toast.success('Name updated');
    } catch (saveError) {
      setError(getFieldErrors(saveError).name ?? '');
      toast.error(getErrorMessage(saveError, 'Could not update your name.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-3">
      <Input
        label="Name"
        autoComplete="name"
        value={name}
        error={error}
        onChange={(event) => {
          setName(event.target.value);
          setError('');
        }}
      />
      <Button type="submit" loading={saving} disabled={name.trim() === user.name}>
        Save name
      </Button>
    </form>
  );
}
