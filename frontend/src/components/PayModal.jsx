import CompleteTaskButton from "./CompleteTaskButton";
import PayButton from "./PayButton";

const PayModal = ({ blogId, user, onUnlock }) => {
  return (
    <div>
      <h2 className="pr-8 text-[30px] font-medium leading-[1.1] tracking-[-0.02em]">
        Unlock this article
      </h2>
      <p className="mt-3 text-[17px] leading-[1.55] text-muted">
        Pay half a cent, or let a sponsor pay for you. Once unlocked, it stays
        yours.
      </p>

      <div className="mt-7 flex flex-col gap-3">
        <PayButton blogId={blogId} user={user} onUnlock={onUnlock} />
        <p className="text-center font-sans text-[13px] text-muted">or</p>
        <CompleteTaskButton blogId={blogId} user={user} />
      </div>
    </div>
  );
};

export default PayModal;
