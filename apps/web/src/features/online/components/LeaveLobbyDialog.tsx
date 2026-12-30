import {Button} from '../../../components/common/Button.tsx';
import {Modal} from '../../../components/common/Modal.tsx';
import {LeaveMatchIcon} from '../../gameplay/components/LeaveMatchIcon.tsx';

export type LeaveLobbyDialogProps = {
  open: boolean;
  error?: string | null;
  onStay: () => void;
  onLeave: () => void;
};

const actionButtonClass =
  'min-h-[3.25rem] rounded-full text-base font-bold';

export function LeaveLobbyDialog({
  open,
  error,
  onStay,
  onLeave,
}: LeaveLobbyDialogProps) {
  return (
    <Modal
      open={open}
      variant="confirmation"
      showCloseButton
      icon={<LeaveMatchIcon />}
      title="Leave this lobby?"
      onClose={onStay}
    >
      <p className="text-sm text-text-muted">
        You will leave the room and return to Play Online.
      </p>
      {error ? (
        <p className="mt-3 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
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