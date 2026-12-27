import {Button} from '../../../components/common/Button.tsx';
import {Modal} from '../../../components/common/Modal.tsx';

export type LeaveMatchDialogProps = {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
};

export function LeaveMatchDialog({
  open,
  onStay,
  onLeave,
}: LeaveMatchDialogProps) {
  return (
    <Modal open={open} title="Leave this match?" onClose={onStay}>
      <p className="text-sm text-text-muted">
        Your current progress will be lost.
      </p>
      <div className="mt-5 flex flex-col gap-3">
        <Button
          fullWidth
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={onStay}
        >
          Stay
        </Button>
        <Button
          variant="danger"
          fullWidth
          className="min-h-12 rounded-lg text-base font-bold"
          onClick={onLeave}
        >
          Leave
        </Button>
      </div>
    </Modal>
  );
}
