const GAME_TITLE = "BASKETCALL";

const CAT_EXPRESSIONS = [
    "₍^. .^₎Ⳋ",
    "≽^•⩊•^≼",
    "—ฅ/ᐠ. ̫ .ᐟ\\ฅ —",
];

const SLEEPING_CAT = "/ᐠ_ ꞈ _ᐟ\\ɴʏᴀ~";

const TYPE_SPEED = 180;
const CAT_INTERVAL = 1000;
const LOOP_DELAY = 1500;

export function titleAnimation() {
    let focused = !document.hidden;

    let titleIndex = 0;
    let catIndex = 0;

    let typingInterval: ReturnType<typeof setInterval> | undefined;
    let catInterval: ReturnType<typeof setInterval> | undefined;
    let loopTimeout: ReturnType<typeof setTimeout> | undefined;

    let currentTitle = "";

    function renderTitle() {
        const status = focused
            ? "Enjoy Playing!"
            : "GET BACK HERE!";

        const cat = focused
            ? CAT_EXPRESSIONS[catIndex]
            : SLEEPING_CAT;
            
        document.title = focused
            ? `${currentTitle} - ${status} ${cat}` 
            : `${status} ${cat}` ;
    }

    function stopTimers() {
        clearInterval(typingInterval);
        clearInterval(catInterval);
        clearTimeout(loopTimeout);
    }

    function startCatAnimation() {
        catIndex = 0;

        catInterval = setInterval(() => {
            if (!focused) return;

            catIndex = (catIndex + 1) % CAT_EXPRESSIONS.length;
            renderTitle();
        }, CAT_INTERVAL);
    }

    function startTypingAnimation() {
        titleIndex = 0;
        currentTitle = "";

        typingInterval = setInterval(() => {
            if (!focused) return;

            titleIndex++;

            currentTitle = GAME_TITLE.slice(0, titleIndex);

            renderTitle();

            if(titleIndex >= GAME_TITLE.length) {
                clearInterval(typingInterval);

                loopTimeout = setTimeout(() => {
                    if (!focused) return;

                    currentTitle = "";
                    renderTitle();

                    startTypingAnimation();
                }, LOOP_DELAY);
            }
        }, TYPE_SPEED);
    }

    function onFocusChange() {
        focused = !document.hidden;

        stopTimers();

        if (focused) {
            currentTitle = GAME_TITLE;
            renderTitle();

            startCatAnimation();
            startTypingAnimation();
        } else {
            currentTitle = GAME_TITLE;
            catIndex = 0;

            renderTitle();
        }
    }

    document.addEventListener("visibilitychange", onFocusChange);

    onFocusChange();

    return () => {
        stopTimers();
        document.removeEventListener(
            "visibilitychange",
            onFocusChange
        )
    }
}