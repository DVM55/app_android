import { Dimensions } from "react-native";
import { State } from "react-native-gesture-handler";

const { width } = Dimensions.get("window");

// Get vote icon configuration
export const getVoteIcon = (voteType) => {
  const reactions = {
    LIKE: { emoji: "👍", color: "#007AFF" },
    LOVE: { emoji: "❤️", color: "#FF6B6B" },
    HAHA: { emoji: "😂", color: "#FFD93D" },
    WOW: { emoji: "😮", color: "#FF8C00" },
    SAD: { emoji: "😢", color: "#87CEEB" },
    ANGRY: { emoji: "😡", color: "#FF4500" },
  };
  return reactions[voteType] || reactions.LOVE;
};

// Get reaction type from gesture position
export const getReactionFromPosition = (gestureX, voteButtonLayout) => {
  const reactions = ["LIKE", "LOVE", "HAHA", "WOW", "SAD", "ANGRY"];
  const modalLeft = Math.max(10, Math.min(voteButtonLayout.x - 100, width - 290));
  const reactionWidth = 48; // Width of each reaction button
  const padding = 8; // Padding from modal edges

  // Calculate relative position within modal
  const relativeX = gestureX - modalLeft - padding;
  const reactionIndex = Math.floor(relativeX / (reactionWidth + 4)); // 4 is margin between reactions

  if (reactionIndex >= 0 && reactionIndex < reactions.length) {
    return reactions[reactionIndex];
  }
  return null;
};

// Create gesture handlers
export const createGestureHandlers = (
  voteModalVisible,
  voteButtonLayout,
  setHoveredReaction,
  setIsDragging,
  hoveredReaction,
  selectVoteType,
) => {
  const onGestureEvent = (event) => {
    if (!voteModalVisible) return;

    const { x } = event.nativeEvent;
    const reaction = getReactionFromPosition(x, voteButtonLayout);

    if (reaction && reaction !== hoveredReaction) {
      setHoveredReaction(reaction);
    }
  };

  const onHandlerStateChange = (event) => {
    const { state, x } = event.nativeEvent;

    switch (state) {
      case State.BEGAN:
        setIsDragging(true);
        break;

      case State.ACTIVE:
        const reaction = getReactionFromPosition(x, voteButtonLayout);
        if (reaction) {
          setHoveredReaction(reaction);
        }
        break;

      case State.END:
      case State.CANCELLED:
        if (hoveredReaction && setIsDragging) {
          selectVoteType(hoveredReaction);
        }
        setIsDragging(false);
        break;
    }
  };

  return { onGestureEvent, onHandlerStateChange };
};
