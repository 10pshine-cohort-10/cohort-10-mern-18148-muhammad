import { useParams } from 'react-router-dom';
import PlaceholderPage from '../components/common/PlaceholderPage.jsx';

// One page serves both /notes/new and /notes/:id.
export default function NoteEditorPage() {
  const { id } = useParams();

  return (
    <PlaceholderPage
      title={id ? `Edit note ${id}` : 'New note'}
      description="The rich text editor is added in PR-12."
      links={[{ to: '/', label: 'Back to notes' }]}
    />
  );
}
