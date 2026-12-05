import { useState } from 'react';
import { RestaurantPhoto } from './components';
import { DishDialog } from './DishDialog';
import type { Photo } from './restaurants';

type Highlight = {
  name: string;
  reference?: string;
  score?: number;
  reason?: string;
  photo?: Photo;
};

export function TwinDishHighlights({ dishes, restaurant }: { dishes: Highlight[]; restaurant?: string }) {
  const [selected, setSelected] = useState<Highlight>();

  return <>
    <div className="katz-bubbles twin-dish-bubbles" role="group" aria-label="Dish highlights">
      {dishes.filter((dish) => dish.score !== 0).map((dish) => {
        if (!dish.photo && !dish.reference && !dish.reason) return <span className="katz-bubble" key={dish.name}>
          <span className="dish-bubble-label"><strong>{dish.name}</strong></span>
        </span>;
        const preview = dish.photo?.url;
        return <button type="button" key={dish.name + '|' + (dish.reference ?? '')}
          className="katz-bubble" aria-haspopup="dialog" onClick={() => setSelected(dish)}>
          {preview && <span className="dish-bubble-preview">
            <img src={preview} alt="" loading="lazy" />
          </span>}
          <span className="dish-bubble-label">
            <strong>{dish.name || dish.reference}</strong>
            {dish.score !== undefined && <span>{dish.score}% match</span>}
          </span>
        </button>;
      })}
    </div>
    {selected && <DishDialog name={selected.name || 'No comparable dish found'}
      description={selected.reason ?? ''} onClose={() => setSelected(undefined)}>
      {selected.reference && <p>{restaurant} · {selected.reference} · <strong>{selected.score}% match</strong></p>}
      {selected.photo && <RestaurantPhoto key={selected.photo.url} photo={selected.photo} kind="dish-photo" />}
    </DishDialog>}
  </>;
}
