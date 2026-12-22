import { Plus } from "lucide-react";
import Shell from "../components/Shell";

const faqs = [
  {
    question: "What is ReadQuest?",
    answer:
      "ReadQuest is a platform where readers can access premium content by completing sponsored tasks or making a small payment.",
  },
  {
    question: "How does unlocking a blog work?",
    answer:
      "You can unlock a premium blog either by making a small payment or by completing an eligible sponsored task.",
  },
  {
    question: "Do I have to pay every time I read a blog?",
    answer:
      "No. Once you unlock a blog, it is added to your account and you can access it again without paying again.",
  },
  {
    question: "What are sponsored tasks?",
    answer:
      "Sponsored tasks are created by companies that want to reach readers. Completing an eligible task can give you access to premium content.",
  },
  {
    question: "Can companies create their own tasks?",
    answer:
      "Yes. Companies can create sponsored tasks, provide the required details and fund the campaign.",
  },
];

const FAQ = ({ user, setUser }) => {
  return (
    <Shell user={user} setUser={setUser} narrow>
      <h1 className="text-[clamp(36px,5vw,60px)] font-normal leading-[1.05] tracking-[-0.025em]">
        Questions, answered
      </h1>
      <p className="mt-5 max-w-[32em] text-[20px] leading-[1.6] text-muted">
        How reading, unlocking and sponsoring work on ReadQuest.
      </p>

      <div className="mt-12 divide-y divide-rule border-y border-rule">
        {faqs.map((faq) => (
          <details key={faq.question} className="group py-6">
            <summary className="flex cursor-pointer items-center justify-between gap-6 text-[24px] font-medium leading-[1.25] tracking-[-0.01em]">
              {faq.question}
              <Plus size={22} className="faq-mark shrink-0 text-brass" />
            </summary>
            <p className="mt-4 max-w-[34em] text-[19px] leading-[1.7] text-muted">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </Shell>
  );
};

export default FAQ;
