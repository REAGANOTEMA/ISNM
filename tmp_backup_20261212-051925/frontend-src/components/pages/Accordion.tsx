import { useState } from 'react';
import { Plus } from 'lucide-react';

interface AccordionItem {
  id: number | string;
  question: string;
  answer: string;
}

export function Accordion({ items }: { items: AccordionItem[] }) {
  const [open, setOpen] = useState<number | string | null>(items[0]?.id ?? null);

  return (
    <div className="accordion">
      {items.map((item) => {
        const isOpen = open === item.id;
        return (
          <div key={item.id} className={`accordion__item${isOpen ? ' is-open' : ''}`}>
            <button
              type="button"
              className="accordion__trigger"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : item.id)}
            >
              <span>{item.question}</span>
              <Plus size={18} className="accordion__icon" aria-hidden="true" />
            </button>
            <div className="accordion__panel" role="region">
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
