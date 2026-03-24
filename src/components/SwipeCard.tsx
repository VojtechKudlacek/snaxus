import type { Snack } from "@/types/snack";
import {
  type PanInfo,
  motion,
  useAnimation,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { type Ref, useImperativeHandle, useRef } from "react";

export type VoteDirection = "like" | "dislike" | "neutral";

export interface SwipeCardHandle {
  swipe: (direction: VoteDirection) => Promise<void>;
}

interface SwipeCardProps {
  snack: Snack;
  onVote: (direction: VoteDirection) => void;
  ref?: Ref<SwipeCardHandle>;
}

const DRAG_THRESHOLD_X = 100;
const DRAG_THRESHOLD_Y = -80;

export function SwipeCard({ snack, onVote, ref }: SwipeCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const controls = useAnimation();
  const isAnimatingRef = useRef(false);

  const rotate = useTransform(x, [-200, 0, 200], [-20, 0, 20]);
  const likeOpacity = useTransform(x, [0, DRAG_THRESHOLD_X], [0, 1]);
  const dislikeOpacity = useTransform(x, [-DRAG_THRESHOLD_X, 0], [1, 0]);
  const neutralOpacity = useTransform(y, [DRAG_THRESHOLD_Y, 0], [1, 0]);

  const triggerVote = async (direction: VoteDirection): Promise<void> => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    const exitAnimation =
      direction === "like"
        ? { x: 600, opacity: 0, rotate: 20 }
        : direction === "dislike"
          ? { x: -600, opacity: 0, rotate: -20 }
          : { y: -600, opacity: 0 };

    await controls.start({
      ...exitAnimation,
      transition: { duration: 0.35, ease: "easeOut" },
    });
    onVote(direction);
  };

  useImperativeHandle(ref, () => ({
    swipe: triggerVote,
  }));

  const handleDragEnd = async (_: unknown, info: PanInfo) => {
    if (isAnimatingRef.current) return;

    const { offset } = info;

    if (offset.y < DRAG_THRESHOLD_Y) {
      await triggerVote("neutral");
    } else if (offset.x > DRAG_THRESHOLD_X) {
      await triggerVote("like");
    } else if (offset.x < -DRAG_THRESHOLD_X) {
      await triggerVote("dislike");
    } else {
      await controls.start({
        x: 0,
        y: 0,
        transition: { type: "spring", stiffness: 300, damping: 20 },
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="absolute inset-0"
      data-testid="swipe-card"
    >
      <motion.div
        style={{ x, y, rotate }}
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={1}
        onDragEnd={handleDragEnd}
        animate={controls}
        className="absolute inset-0 select-none cursor-grab active:cursor-grabbing overflow-hidden rounded-3xl"
      >
        <img
          src={snack.image}
          alt={snack.title}
          className="absolute inset-0 w-full h-full object-cover"
        />

        <motion.div
          style={{ opacity: likeOpacity }}
          className="absolute inset-0 flex justify-start px-8 z-10 pointer-events-none"
        >
          <span className="absolute left-8 top-[15vh] text-8xl font-black uppercase tracking-widest text-green-500 border-[6px] border-green-500 rounded-xl px-5 py-2 -rotate-12">
            LIKE
          </span>
        </motion.div>

        <motion.div
          style={{ opacity: dislikeOpacity }}
          className="absolute inset-0 flex justify-end px-8 z-10 pointer-events-none"
        >
          <span className="absolute right-8 top-[15vh] text-8xl font-black uppercase tracking-widest text-red-500 border-[6px] border-red-500 rounded-xl px-5 py-2 rotate-12">
            NOPE
          </span>
        </motion.div>

        <motion.div
          style={{ opacity: neutralOpacity }}
          className="absolute inset-0 flex justify-center z-10 pointer-events-none"
        >
          <span className="absolute top-[15vh] text-8xl font-black uppercase tracking-widest text-gray-400 border-[6px] border-gray-400 rounded-xl px-5 py-2">
            MEH
          </span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
