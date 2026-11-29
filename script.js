document.addEventListener("DOMContentLoaded", () => {
    const navButtons = document.querySelectorAll(".nav-btn");
    const mobileMenuItems = document.querySelectorAll(".mobile-menu-item");
    const activePill = document.getElementById("active-pill");
    const themeBtn = document.getElementById("theme-btn");
    const mobileThemeButton = document.getElementById("mobile-theme-button");
    const nav = document.getElementById("nav");
    const glare = document.getElementById("glare");
    const mobileNavPanel = document.getElementById("mobile-nav-panel");
    const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
    const mobileNavClose = document.getElementById("mobile-nav-close");
    const mobileNavBackdrop = document.getElementById("mobile-nav-backdrop");
    const primeForm = document.getElementById("prime-form");
    const numberInput = document.getElementById("number-input");
    const primeResult = document.getElementById("prime-result");
    const rangeForm = document.getElementById("range-form");
    const rangeStart = document.getElementById("range-start");
    const rangeEnd = document.getElementById("range-end");
    const rangeResult = document.getElementById("range-result");
    const primeList = document.getElementById("prime-list");
    const multipleForm = document.getElementById("multiple-form");
    const multipleInput = document.getElementById("multiple-input");
    const multipleResult = document.getElementById("multiple-result");
    const lcmResult = document.getElementById("lcm-result");
    const gcdResult = document.getElementById("gcd-result");
    const decompositionForm = document.getElementById("decomposition-form");
    const decompositionInput = document.getElementById("decomposition-input");
    const decompositionResult = document.getElementById("decomposition-result");
    const factorizationResult = document.getElementById("factorization-result");
    const primeDivisorsResult = document.getElementById("prime-divisors-result");
    const allDivisorsResult = document.getElementById("all-divisors-result");

    function isPrimeNumber(value) {
        if (value < 2) return false;
        if (value === 2) return true;
        if (value % 2 === 0) return false;

        for (let divisor = 3; divisor <= Math.sqrt(value); divisor += 2) {
            if (value % divisor === 0) return false;
        }

        return true;
    }

    function findPrimesInRange(start, end) {
        const low = Math.max(2, start);
        const primes = [];
        if (low > end) return primes;

        const limit = Math.floor(Math.sqrt(end));
        const sieve = new Uint8Array(limit + 1);
        sieve.fill(1, 2);
        const basePrimes = [];

        for (let candidate = 2; candidate <= limit; candidate++) {
            if (!sieve[candidate]) continue;
            basePrimes.push(candidate);
            for (let multiple = candidate * candidate; multiple <= limit; multiple += candidate) {
                sieve[multiple] = 0;
            }
        }

        const rangeSieve = new Uint8Array(end - low + 1);
        rangeSieve.fill(1);
        for (const prime of basePrimes) {
            const firstMultiple = Math.max(prime * prime, Math.ceil(low / prime) * prime);
            for (let multiple = firstMultiple; multiple <= end; multiple += prime) {
                rangeSieve[multiple - low] = 0;
            }
        }

        for (let index = 0; index < rangeSieve.length; index++) {
            if (rangeSieve[index]) primes.push(low + index);
        }
        return primes;
    }

    function greatestCommonDivisor(first, second) {
        while (second !== 0n) {
            [first, second] = [second, first % second];
        }
        return first;
    }

    function decomposeNumber(value) {
        let remaining = value;
        const factors = [];

        for (let divisor = 2; divisor <= remaining / divisor; divisor += divisor === 2 ? 1 : 2) {
            if (remaining % divisor !== 0) continue;

            let exponent = 0;
            do {
                remaining /= divisor;
                exponent++;
            } while (remaining % divisor === 0);
            factors.push({ prime: divisor, exponent });
        }

        if (remaining > 1) factors.push({ prime: remaining, exponent: 1 });

        const divisors = [1];
        for (const { prime, exponent } of factors) {
            const existingDivisors = [...divisors];
            let multiplier = 1;
            for (let power = 1; power <= exponent; power++) {
                multiplier *= prime;
                for (const divisor of existingDivisors) {
                    divisors.push(divisor * multiplier);
                }
            }
        }

        divisors.sort((first, second) => first - second);
        return { factors, divisors };
    }

    primeForm.addEventListener("submit", event => {
        event.preventDefault();

        const value = Number(numberInput.value);
        if (!Number.isSafeInteger(value)) {
            primeResult.textContent = "Enter a whole number within the safe number range.";
            primeResult.classList.remove("is-prime");
            primeResult.classList.add("is-not-prime");
            return;
        }

        const isPrime = isPrimeNumber(value);

        primeResult.textContent = `${value} is ${isPrime ? "a prime" : "not a prime"} number.`;
        primeResult.classList.toggle("is-prime", isPrime);
        primeResult.classList.toggle("is-not-prime", !isPrime);
    });

    rangeForm.addEventListener("submit", event => {
        event.preventDefault();

        const first = Number(rangeStart.value);
        const second = Number(rangeEnd.value);
        if (!Number.isSafeInteger(first) || !Number.isSafeInteger(second)) {
            rangeResult.textContent = "Enter whole numbers within the safe number range.";
            primeList.replaceChildren();
            return;
        }

        const start = Math.min(first, second);
        const end = Math.max(first, second);
        if (end > 1_000_000_000_000 || end - start > 100_000) {
            rangeResult.textContent = "Use numbers up to 1,000,000,000,000 and a range no wider than 100,000.";
            primeList.replaceChildren();
            return;
        }

        const primes = findPrimesInRange(start, end);
        rangeResult.textContent = primes.length
            ? `Found ${primes.length} prime number${primes.length === 1 ? "" : "s"}:`
            : "No prime numbers found in this range.";
        primeList.replaceChildren(...primes.map(prime => {
            const item = document.createElement("li");
            item.textContent = prime;
            return item;
        }));
    });

    multipleForm.addEventListener("submit", event => {
        event.preventDefault();

        const entries = multipleInput.value.split(",").map(value => value.trim());
        const values = entries.map(value => /^[+-]?\d+$/.test(value) ? BigInt(value) : null);
        const maxSafeInteger = BigInt(Number.MAX_SAFE_INTEGER);
        if (
            entries.length < 2 ||
            entries.length > 20 ||
            values.some(value => value === null || value < -maxSafeInteger || value > maxSafeInteger)
        ) {
            multipleResult.textContent = "Enter 2 to 20 whole numbers within the safe number range, separated by commas.";
            lcmResult.textContent = "—";
            gcdResult.textContent = "—";
            return;
        }

        let gcd = 0n;
        let lcm = 1n;
        for (const value of values) {
            const absoluteValue = value < 0n ? -value : value;
            gcd = greatestCommonDivisor(gcd, absoluteValue);
            lcm = absoluteValue === 0n
                ? 0n
                : (lcm / greatestCommonDivisor(lcm, absoluteValue)) * absoluteValue;
        }

        multipleResult.textContent = "Calculation complete.";
        lcmResult.textContent = lcm.toString();
        gcdResult.textContent = gcd.toString();
    });

    decompositionForm.addEventListener("submit", event => {
        event.preventDefault();

        const value = Number(decompositionInput.value);
        if (!Number.isSafeInteger(value) || value < 1 || value > 1_000_000_000_000) {
            decompositionResult.textContent = "Enter a positive whole number up to 1,000,000,000,000.";
            factorizationResult.textContent = "—";
            primeDivisorsResult.textContent = "—";
            allDivisorsResult.textContent = "—";
            return;
        }

        const { factors, divisors } = decomposeNumber(value);
        factorizationResult.textContent = factors.length
            ? factors.map(({ prime, exponent }) => exponent === 1 ? prime : `${prime}^${exponent}`).join(" × ")
            : "1";
        primeDivisorsResult.textContent = factors.length
            ? factors.map(({ prime }) => prime).join(", ")
            : "None";
        allDivisorsResult.textContent = divisors.join(", ");
        decompositionResult.textContent = `Decomposition of ${value} complete.`;
    });

    function updatePill(btn, smooth = true) {
        if (!btn) return;

        activePill.style.transition = smooth
            ? "transform .5s cubic-bezier(.34,1.2,.64,1), width .5s cubic-bezier(.34,1.2,.64,1)"
            : "none";

        activePill.style.width = `${btn.offsetWidth}px`;
        activePill.style.transform = `translateX(${btn.offsetLeft}px)`;
    }

    function activatePanel(panelId) {
        const selectedButton = [...navButtons].find(btn => btn.dataset.panel === panelId);
        if (!selectedButton) return;

        navButtons.forEach(btn => {
            const isActive = btn === selectedButton;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-pressed", String(isActive));
        });
        mobileMenuItems.forEach(item => {
            const isActive = item.dataset.panel === panelId;
            item.classList.toggle("active", isActive);
            item.setAttribute("aria-pressed", String(isActive));
        });
        document.querySelectorAll(".prime-checker").forEach(panel => {
            panel.hidden = panel.id !== panelId;
        });
        updatePill(selectedButton);
    }

    function closeMobileMenu() {
        mobileNavPanel.classList.remove("open");
        mobileNavPanel.setAttribute("aria-hidden", "true");
        mobileNavPanel.inert = true;
        mobileMenuToggle.setAttribute("aria-expanded", "false");
        mobileMenuToggle.setAttribute("aria-label", "Open menu");
        mobileNavBackdrop.classList.remove("visible");
        document.body.classList.remove("mobile-menu-open");
    }

    function toggleTheme() {
        const root = document.documentElement;
        const isDark = root.getAttribute("data-theme") === "dark";

        root.setAttribute("data-theme", isDark ? "light" : "dark");
        setTimeout(() => {
            const active = document.querySelector(".nav-btn.active");
            if (active) updatePill(active);
        }, 100);
    }

    const initialActive = document.querySelector(".nav-btn.active");

    if (initialActive) {
        setTimeout(() => {
            updatePill(initialActive, false);
            void activePill.offsetWidth;
        }, 50);
    }

    navButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            activatePanel(btn.dataset.panel);
        });
    });

    mobileMenuItems.forEach(item => {
        item.addEventListener("click", () => {
            activatePanel(item.dataset.panel);
            closeMobileMenu();
        });
    });

    themeBtn.addEventListener("click", toggleTheme);
    mobileThemeButton.addEventListener("click", toggleTheme);

    mobileMenuToggle.addEventListener("click", () => {
        const isOpen = mobileNavPanel.classList.toggle("open");
        mobileNavPanel.setAttribute("aria-hidden", String(!isOpen));
        mobileNavPanel.inert = !isOpen;
        mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
        mobileMenuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
        mobileNavBackdrop.classList.toggle("visible", isOpen);
        document.body.classList.toggle("mobile-menu-open", isOpen);
    });

    mobileNavClose.addEventListener("click", closeMobileMenu);
    mobileNavBackdrop.addEventListener("click", closeMobileMenu);
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && mobileNavPanel.classList.contains("open")) {
            closeMobileMenu();
            mobileMenuToggle.focus();
        }
    });

    window.addEventListener("resize", () => {
        const active = document.querySelector(".nav-btn.active");
        if (active) updatePill(active, false);
    });

    nav.addEventListener("mousemove", e => {
        const rect = nav.getBoundingClientRect();

        glare.style.setProperty("--x", `${e.clientX - rect.left}px`);
        glare.style.setProperty("--y", `${e.clientY - rect.top}px`);
    });
});