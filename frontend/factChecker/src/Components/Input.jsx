import { useState } from "react";
import styles from "./Input.module.css";

function isValidUrl(url) {
    try {
        const parsed = new URL(url);

        return (
            parsed.hostname.includes("youtube.com") ||
            parsed.hostname.includes("youtu.be") ||
            parsed.hostname.includes("instagram.com")
        );
    } catch {
        return false;
    }
}

function Input() {

    const loadingSteps = [
        "Downloading video...",
        "Extracting audio...",
        "Transcribing speech...",
        "Fact checking...",
        "Collecting sources..."
    ];

    const [step, setStep] = useState(0);

    const [checking, setChecking] = useState(false);
    const [url, setUrl] = useState("");

    const handleSubmit = () => {

        if (!isValidUrl(url)) {

            alert("Please enter a valid YouTube or Instagram URL.");

            return;
        }
        setChecking(true);
        setStep(0);

        let current = 0;

        const interval = setInterval(() => {

            current++;

            if (current < loadingSteps.length) {

                setStep(current);

            }

        }, 1000);

        setTimeout(() => {

            clearInterval(interval);

            setChecking(false);
            setStep(0);

        }, 5000);

        console.log(url);
    };

    const buttonText = checking ? loadingSteps[step] : "Check Facts";

    return (

        <div className={styles.wrapper}>

            <input

                type="text"

                placeholder="Paste YouTube or Instagram URL..."

                value={url}

                onChange={(e) => setUrl(e.target.value)}

            />

            <button onClick={handleSubmit} disabled={checking}>
                {buttonText}
            </button>

        </div>

    );
}

export default Input;