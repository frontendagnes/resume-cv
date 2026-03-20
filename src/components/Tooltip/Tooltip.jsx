import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import styled, { css } from "styled-components";

const TooltipWrapper = styled.div`
  position: relative;
  display: ${(props) => props.$display || "inline-block"};
  width: ${(props) => props.$width || "auto"};
`;

const TooltipBubble = styled.div`
  position: fixed;
  z-index: 9999;
  width: ${(props) => props.$width || "auto"};
  background-color: ${(props) => props.$bg || "rgba(0,0,0,0.7)"};
  color: ${(props) => props.$color || "#fff"};
  font-size: ${(props) => props.$fontSize || "0.85rem"};
  font-family: tahoma, sans-serif;
  padding: 6px 10px;
  border-radius: 6px;
  white-space: pre-line;
  text-align: center;
  pointer-events: none;
  opacity: 0;
  transform: translate(-50%, 10px);
  transition:
    opacity 0.5s ease,
    transform 0.5s ease;
  ${(props) =>
    props.$visible &&
    css`
      opacity: 1;
      transform: translate(-50%, 0);
    `}
`;

const Tooltip = ({
  children,
  text,
  backgroundColor,
  color,
  fontSize,
  width,
  containerDisplay,
  containerWidth,
}) => {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const wrapperRef = useRef(null);

  const show = () => {
    if (wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      setCoords({
        top: rect.top - 36,
        left: rect.left + rect.width / 2,
      });
    }
    setVisible(true);
  };

  const hide = () => setVisible(false);

  return (
    <TooltipWrapper
      ref={wrapperRef}
      $display={containerDisplay}
      $width={containerWidth}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {text &&
        createPortal(
          <TooltipBubble
            role="tooltip"
            $visible={visible}
            $bg={backgroundColor}
            $color={color}
            $fontSize={fontSize}
            $width={width}
            style={{ top: coords.top, left: coords.left }}
          >
            {text}
          </TooltipBubble>,
          document.body,
        )}
    </TooltipWrapper>
  );
};

export default Tooltip;
