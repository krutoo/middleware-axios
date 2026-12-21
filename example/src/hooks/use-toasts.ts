import { useState } from 'react';
import { useStableCallback } from '@krutoo/utils/react';

interface Toast {
  id: string;
  message: string;
}

export interface UseToastsReturn {
  items: Array<Toast>;
  toast: (message: string) => void;
  clear: () => void;
}

function generateId() {
  return Math.random().toString(16).slice(2);
}

export function useToasts(): UseToastsReturn {
  const [items, setItems] = useState<Toast[]>([]);

  const toast = useStableCallback<UseToastsReturn['toast']>(message => {
    const item: Toast = {
      id: generateId(),
      message,
    };

    setItems(list => [...list, item]);

    setTimeout(() => {
      setItems(list => list.filter(other => other.id !== item.id));
    }, 2500);
  });

  const clear = useStableCallback(() => {
    setItems([]);
  });

  return {
    items,
    toast,
    clear,
  };
}
