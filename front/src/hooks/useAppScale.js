import { useEffect } from "react";

const useAppScale = () => {
    useEffect(() => {
        const handleResize = () => {
            const isLandscape = window.matchMedia(
                "(orientation: landscape)"
            ).matches;

            const isDesktop = window.innerWidth >= 1000;

            // Desktop OR mobile landscape → use desktop scaling
            const shouldScale = isDesktop || isLandscape;

            // alert(`${innerWidth} ${isLandscape}`)

            console.log(isDesktop, isLandscape)

            const scale = shouldScale
                ? Math.min(
                      1,
                      window.innerWidth / 1920,
                      window.innerHeight / 1080
                  )
                : 1;

            const doc = document.documentElement;
            doc.style.setProperty("--app-scale", `${scale}`);
        };

        window.addEventListener("resize", handleResize);
        window.addEventListener("orientationchange", handleResize);

        handleResize();

        return () => {
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("orientationchange", handleResize);
        };
    }, []);
};

export default useAppScale;