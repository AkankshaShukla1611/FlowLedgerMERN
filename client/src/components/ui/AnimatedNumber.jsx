import { useEffect, useState } from 'react';
import { useMotionValueEvent, useSpring } from 'framer-motion';

function AnimatedNumber({ value, format = (n) => String(Math.round(n)) }) {
  const spring = useSpring(value, { stiffness: 90, damping: 22 });
  const [display, setDisplay] = useState(() => format(value));

  useMotionValueEvent(spring, 'change', (latest) => {
    setDisplay(format(latest));
  });

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <span className="tabular-nums">{display}</span>;
}

export function AnimatedCurrency({ amount }) {
  const formatter = (n) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);

  return <AnimatedNumber value={amount} format={formatter} />;
}

export default AnimatedNumber;
