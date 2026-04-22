'use client';

import { ORDER_STATUSES, getStatusIndex } from '../lib/orderStatus';

export default function OrderProgress({ status }) {
  const currentIndex = getStatusIndex(status);
  const progress = currentIndex <= 0
    ? 0
    : (currentIndex / (ORDER_STATUSES.length - 1)) * 100;

  return (
    <div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-green-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="grid grid-cols-5 gap-2 mt-3 text-xs">
        {ORDER_STATUSES.map((item, index) => (
          <p
            key={item.value}
            className={index <= currentIndex ? 'text-green-700 font-semibold' : 'text-gray-400'}
          >
            {item.label}
          </p>
        ))}
      </div>
    </div>
  );
}
