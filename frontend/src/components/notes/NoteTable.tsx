// import { Pencil, Pin, PinOff, Trash2 } from 'lucide-react';
// import { Link } from 'react-router-dom';
// import type { Note } from '../../types/note';
// import { formatRelativeTime } from '../../utils/formatDate';
// import { noteFields } from '../../utils/noteFields';

// interface Props {
//   notes: Note[];
//   onDelete: (note: Note) => void;
//   onTogglePin: (note: Note) => void;
// }

// const icon =
//   'inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white transition';

// function Actions({ note, onDelete, onTogglePin }: { note: Note } & Omit<Props, 'notes'>) {
//   const { pinned } = noteFields(note);
//   const PinIcon = pinned ? PinOff : Pin;
//   const pinLabel = pinned ? 'Unpin' : 'Pin';
//   return (
//     <div className="flex gap-1.5">
//       <button
//         type="button"
//         title={pinLabel}
//         aria-label={`${pinLabel} ${note.title}`}
//         onClick={() => onTogglePin(note)}
//         className={`${icon} hover:border-fuchsia-300 hover:bg-fuchsia-50 ${pinned ? 'text-fuchsia-700' : 'text-slate-600'}`}
//       >
//         <PinIcon className="size-4" aria-hidden="true" />
//       </button>
//       <Link
//         to={`/notes/${note.id}`}
//         title="Edit"
//         aria-label={`Edit ${note.title}`}
//         className={`${icon} text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50`}
//       >
//         <Pencil className="size-4" aria-hidden="true" />
//       </Link>
//       <button
//         type="button"
//         title="Delete"
//         aria-label={`Delete ${note.title}`}
//         onClick={() => onDelete(note)}
//         className={`${icon} text-red-600 hover:border-red-300 hover:bg-red-50`}
//       >
//         <Trash2 className="size-4" aria-hidden="true" />
//       </button>
//     </div>
//   );
// }

// /** "Pinned" for pinned notes, "Normal" for all others. */
// function StatusBadge({ pinned }: { pinned: boolean }) {
//   if (pinned) {
//     return (
//       <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-100 px-2.5 py-1 text-xs font-semibold text-fuchsia-800">
//         <Pin className="size-3" aria-hidden="true" />
//         Pinned
//       </span>
//     );
//   }
//   return (
//     <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
//       Normal
//     </span>
//   );
// }

// export default function NoteTable({ notes, onDelete, onTogglePin }: Props) {
//   const handlers = { onDelete, onTogglePin };
//   return (
//     <>
//       {/* Phones: one card per note */}
//       <ul className="space-y-3 md:hidden">
//         {notes.map((note) => {
//           const { preview, createdAt, updatedAt, pinned } = noteFields(note);
//           return (
//             <li key={note.id} className="rounded-2xl border border-slate-200 bg-white p-4">
//               <div className="flex items-start justify-between gap-2">
//                 <p className="min-w-0 truncate font-semibold">{note.title}</p>
//                 <StatusBadge pinned={pinned} />
//               </div>
//               <p className="mt-1 line-clamp-2 text-sm text-slate-500">{preview}</p>
//               <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500">
//                 <div>
//                   <dt className="font-semibold text-slate-600">Created</dt>
//                   <dd>{formatRelativeTime(createdAt) || '—'}</dd>
//                 </div>
//                 <div>
//                   <dt className="font-semibold text-slate-600">Updated</dt>
//                   <dd>{formatRelativeTime(updatedAt) || '—'}</dd>
//                 </div>
//               </dl>
//               <div className="mt-3 flex justify-end">
//                 <Actions note={note} {...handlers} />
//               </div>
//             </li>
//           );
//         })}
//       </ul>

//       {/* Tablets and up: table */}
//       <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
//         <table className="w-full text-left text-sm">
//           <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
//             <tr>
//               <th scope="col" className="px-5 py-3.5">
//                 Note
//               </th>
//               <th scope="col" className="px-5 py-3.5">
//                 Status
//               </th>
//               {/* <th scope="col" className="px-5 py-3.5">
//                 Created
//               </th> */}
//               <th scope="col" className="px-5 py-3.5">
//                 Updated
//               </th>
//               <th scope="col" className="px-5 py-3.5 text-right">
//                 Actions
//               </th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-slate-100">
//             {notes.map((note) => {
//               const { preview, createdAt, updatedAt, pinned } = noteFields(note);
//               return (
//                 <tr key={note.id} className="transition hover:bg-indigo-50/40">
//                   <th scope="row" className="w-full max-w-0 min-w-56 px-5 py-3.5 font-normal">
//                     <span className="block truncate font-semibold">{note.title}</span>
//                     <span className="mt-0.5 block truncate text-slate-500">{preview}</span>
//                   </th>
//                   <td className="px-5 py-3.5 whitespace-nowrap">
//                     <StatusBadge pinned={pinned} />
//                   </td>
//                   {/* <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">
//                     {formatRelativeTime(createdAt) || '—'}
//                   </td> */}
//                   <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">
//                     {formatRelativeTime(updatedAt) || '—'}
//                   </td>
//                   <td className="px-5 py-3.5">
//                     <div className="flex justify-end">
//                       <Actions note={note} {...handlers} />
//                     </div>
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </>
//   );
// }

import { Pencil, Pin, PinOff, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Note } from '../../types/note';
import { formatRelativeTime } from '../../utils/formatDate';
import { noteFields } from '../../utils/noteFields';

interface Props {
  notes: Note[];
  onDelete: (note: Note) => void;
  onTogglePin: (note: Note) => void;
}

const icon =
  'inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white transition';

function Actions({ note, onDelete, onTogglePin }: { note: Note } & Omit<Props, 'notes'>) {
  const { pinned } = noteFields(note);
  const PinIcon = pinned ? PinOff : Pin;
  const pinLabel = pinned ? 'Unpin' : 'Pin';

  return (
    <div className="flex justify-end gap-1.5">
      <button
        type="button"
        title={pinLabel}
        aria-label={`${pinLabel} ${note.title}`}
        onClick={() => onTogglePin(note)}
        className={`${icon} hover:border-fuchsia-300 hover:bg-fuchsia-50 ${
          pinned ? 'text-fuchsia-700' : 'text-slate-600'
        }`}
      >
        <PinIcon className="size-4" aria-hidden="true" />
      </button>

      <Link
        to={`/notes/${note.id}`}
        title="Edit"
        aria-label={`Edit ${note.title}`}
        className={`${icon} text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50`}
      >
        <Pencil className="size-4" aria-hidden="true" />
      </Link>

      <button
        type="button"
        title="Delete"
        aria-label={`Delete ${note.title}`}
        onClick={() => onDelete(note)}
        className={`${icon} text-red-600 hover:border-red-300 hover:bg-red-50`}
      >
        <Trash2 className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** "Pinned" for pinned notes, "Normal" for all others. */
function StatusBadge({ pinned }: { pinned: boolean }) {
  if (pinned) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-100 px-2.5 py-1 text-xs font-semibold text-fuchsia-800">
        <Pin className="size-3" aria-hidden="true" />
        Pinned
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
      Normal
    </span>
  );
}

export default function NoteTable({ notes, onDelete, onTogglePin }: Props) {
  const handlers = { onDelete, onTogglePin };

  return (
    <>
      {/* Mobile: Card layout */}
      <ul className="space-y-3 md:hidden">
        {notes.map((note) => {
          const { preview, createdAt, updatedAt, pinned } = noteFields(note);

          return (
            <li key={note.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 truncate font-semibold">{note.title}</p>

                <StatusBadge pinned={pinned} />
              </div>

              <p className="mt-1 line-clamp-2 text-sm text-slate-500">{preview}</p>

              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500">
                <div>
                  <dt className="font-semibold text-slate-600">Created</dt>
                  <dd>{formatRelativeTime(createdAt) || '—'}</dd>
                </div>

                <div>
                  <dt className="font-semibold text-slate-600">Updated</dt>
                  <dd>{formatRelativeTime(updatedAt) || '—'}</dd>
                </div>
              </dl>

              <div className="mt-3 flex justify-end">
                <Actions note={note} {...handlers} />
              </div>
            </li>
          );
        })}
      </ul>

      {/* Desktop and tablets: Fixed-width table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full table-fixed text-left text-sm">
          {/* Column widths */}
          <colgroup>
            <col className="w-[40%]" />
            <col className="w-[15%]" />
            <col className="w-[20%]" />
            <col className="w-[25%]" />
          </colgroup>

          <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
            <tr>
              <th scope="col" className="px-5 py-3.5">
                Note
              </th>

              <th scope="col" className="px-5 py-3.5">
                Status
              </th>

              <th scope="col" className="px-5 py-3.5">
                Updated
              </th>

              <th scope="col" className="px-5 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {notes.map((note) => {
              const { preview, updatedAt, pinned } = noteFields(note);

              return (
                <tr key={note.id} className="transition hover:bg-indigo-50/40">
                  {/* Note */}
                  <th scope="row" className="px-5 py-3.5 text-left font-normal">
                    <span className="block truncate font-semibold">{note.title}</span>

                    <span className="mt-0.5 block truncate text-slate-500">{preview}</span>
                  </th>

                  {/* Status */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <StatusBadge pinned={pinned} />
                  </td>

                  {/* Updated */}
                  <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">
                    {formatRelativeTime(updatedAt) || '—'}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3.5">
                    <Actions note={note} {...handlers} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
