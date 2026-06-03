import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function Cursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;

    // Quick setters for performance
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.15, ease: "power3" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.15, ease: "power3" });

    const moveCursor = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const handleHoverEnter = (e) => {
      const target = e.target;
      if (target.closest('[data-magnetic]') || target.closest('button') || target.closest('a')) {
        cursor.classList.add('hovering');
        cursor.classList.remove('typing');
      } else if (target.closest('textarea') || target.closest('input')) {
        cursor.classList.add('typing');
        cursor.classList.remove('hovering');
      }
    };

    const handleHoverLeave = () => {
      cursor.classList.remove('hovering', 'typing');
    };

    window.addEventListener('mousemove', moveCursor);
    document.body.addEventListener('mouseover', handleHoverEnter);
    document.body.addEventListener('mouseout', handleHoverLeave);

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      document.body.removeEventListener('mouseover', handleHoverEnter);
      document.body.removeEventListener('mouseout', handleHoverLeave);
    };
  }, []);

  return <div id="custom-cursor" ref={cursorRef} />;
}
