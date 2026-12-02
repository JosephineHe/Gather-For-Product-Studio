import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';

export function DishDialog({ name, description, onClose, children }: {
  name: string;
  description: string;
  onClose: () => void;
  children?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return <dialog ref={dialog} className="dish-dialog" aria-labelledby={heading} onClose={onClose}>
    <header className="dish-dialog-heading">
      <h3 id={heading}>{name}</h3>
      <button type="button" className="dish-dialog-close" aria-label="Close dish details"
        onClick={() => dialog.current?.close()}>
        <X aria-hidden="true" />
      </button>
    </header>
    {children}
    {description && <p>{description}</p>}
  </dialog>;
}
