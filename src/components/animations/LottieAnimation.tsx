import Lottie from "lottie-react";
import { useEffect, useState } from "react";

interface LottieAnimationProps {
  type: "loading" | "empty-tasks" | "empty-events" | "success" | "calendar" | "celebration" | "sun";
  className?: string;
}

// Free Lottie animation data URLs
const animations = {
  loading: "https://lottie.host/e4836762-1e01-4713-a1c5-24e99620863e/BaG4UL9sUU.json",
  "empty-tasks": "https://lottie.host/0aef2e4c-4f32-4b5f-ae2c-7f5e2de28f9c/lkYXJTpqYq.json",
  "empty-events": "https://lottie.host/671ff6e9-73f3-4e2a-81e0-c0d12e93caec/eXPdIj8yzg.json",
  success: "https://lottie.host/7e858ef1-d710-4eaa-b9f4-6e58e1fcf2e1/jwTlD7l17g.json",
  calendar: "https://lottie.host/ed0b3c63-36b3-455f-8f76-e82cdafe53b3/C2qj0bOJMy.json",
  celebration: "https://lottie.host/4b0f9d7f-7ee8-4db3-b9af-d2f4bf5e1b7f/4tYl9xKEIz.json", // Used as a sunny vibe placeholder
  sun: "https://lottie.host/4b0f9d7f-7ee8-4db3-b9af-d2f4bf5e1b7f/4tYl9xKEIz.json"
};

export const LottieAnimation = ({ type, className = "" }: LottieAnimationProps) => {
  const [animationData, setAnimationData] = useState<any>(null);

  useEffect(() => {
    fetch(animations[type])
      .then((response) => response.json())
      .then((data) => setAnimationData(data))
      .catch((error) => console.error("Error loading animation:", error));
  }, [type]);

  if (!animationData) return null;

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Lottie
        animationData={animationData}
        loop={type === "loading"}
        className="w-full h-full"
      />
    </div>
  );
};
