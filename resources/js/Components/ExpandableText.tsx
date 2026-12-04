import React, { useState, useId, useRef, useEffect } from 'react';
import parse from 'html-react-parser';
import DOMPurify from 'dompurify';

interface ExpandableTextProps {
  /** HTML string content to display */
  htmlContent: string;
  /** Number of visible lines when collapsed (default: 3) */
  maxLines?: number;
  /** Custom label for the expand button */
  showMoreLabel?: string;
  /** Custom label for the collapse button */
  showLessLabel?: string;
  /** Optional CSS class for the wrapper */
  className?: string;
  /** Optional CSS class for the toggle button */
  buttonClassName?: string;
}

export const ExpandableText: React.FC<ExpandableTextProps> = ({
  htmlContent,
  maxLines = 3,
  showMoreLabel = 'Show more',
  showLessLabel = 'Show less',
  className = '',
  buttonClassName = '',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const contentId = useId();

  // Sanitize HTML to prevent XSS attacks before parsing
  const cleanHtml = DOMPurify.sanitize(htmlContent);

  // Legacy descriptions were stored as plain text (newlines instead of tags).
  const isHtml = /<[a-z][\s\S]*>/i.test(cleanHtml);

  // Check if the rendered HTML actually exceeds maxLines
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const checkOverflow = () => {
      setIsOverflowing(el.scrollHeight > el.clientHeight);
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [cleanHtml, maxLines]);

  const collapsedStyles: React.CSSProperties = !isExpanded
    ? {
        display: '-webkit-box',
        WebkitLineClamp: maxLines,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }
    : {};

  return (
    <div className={className}>
      <div
        id={contentId}
        ref={contentRef}
        className={isHtml ? 'rich-text' : 'whitespace-pre-line'}
        style={collapsedStyles}
      >
        {parse(cleanHtml)}
      </div>

      {(isOverflowing || isExpanded) && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-controls={contentId}
          className={buttonClassName}
          style={{
            background: 'none',
            border: 'none',
            color: '#0066cc',
            cursor: 'pointer',
            padding: 0,
            marginTop: '4px',
            font: 'inherit',
            textDecoration: 'underline',
          }}
        >
          {isExpanded ? showLessLabel : showMoreLabel}
        </button>
      )}
    </div>
  );
};
