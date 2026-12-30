import { Modal, ModalCloseTrigger, useOverlayState } from "@heroui/react";
import { ReactNode } from "react";

type Props = {
  state: ReturnType<typeof useOverlayState>;
  title?: string;
  footer?: ReactNode;
  dialogClassName?: string;
  children: ReactNode;
};

const AppModal = ({
  state,
  title,
  footer,
  dialogClassName,
  children,
}: Props) => {
  return (
    <Modal.Backdrop isOpen={state.isOpen} onOpenChange={state.setOpen}>
      <Modal.Container placement="center">
        <Modal.Dialog
          className={dialogClassName}
          aria-label={title ? undefined : "Image preview"}
        >
          <ModalCloseTrigger />

          {title && (
            <Modal.Header className="pr-10">
               <Modal.Heading className="text-lg font-semibold"
              >{title}</Modal.Heading>
            </Modal.Header>
          )}
          <Modal.Body>{children}</Modal.Body>
          {footer && <Modal.Footer>{footer}</Modal.Footer>}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
};

export default AppModal;
