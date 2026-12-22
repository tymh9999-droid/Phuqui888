import React from "react";
import { Composition } from "remotion";
import { Promo, PROMO_FRAMES } from "./Promo";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TradewisePromo"
      component={Promo}
      durationInFrames={PROMO_FRAMES}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        url: "jointradewise.com",
        footer: "EDUCATION ONLY · NOT FINANCIAL ADVICE · DEMO DATA",
      }}
    />
  );
};
