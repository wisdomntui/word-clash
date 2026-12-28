import {Button} from '../../../components/common/Button.tsx';
import {Modal} from '../../../components/common/Modal.tsx';
import {LeaveMatchIcon} from './LeaveMatchIcon.tsx';

export type LeaveMatchDialogProps = {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
};

const actionButtonClass =
  'min-h-[3.25rem] rounded-full text-base font-bold';

export function LeaveMatchDialog({
  open,
  onStay,
  onLeave,
}: LeaveMatchDialogProps) {
  return (
    <Modal
      open={open}
      variant="confirmation"
      showCloseButton
      icon={<LeaveMatchIcon />}
      title="Leave this match?"
      onClose={onStay}
    >
      <p className="text-sm text-text-muted">
        Your current progress will be lost.
      </p>
      <div className="mt-5 flex flex-col gap-3">
        <Button
          fullWidth
          className={actionButtonClass}
          data-modal-initial-focus
          autoFocus
          onClick={onStay}
        >
          Stay
        </Button>
        <Button
          variant="danger"
          fullWidth
          className={actionButtonClass}
          onClick={onLeave}
        >
          Leave
        </Button>
      </div>
    </Modal>
  );
}