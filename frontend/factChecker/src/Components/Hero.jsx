import styles from "./Hero.module.css";

function Hero() {
    return (
        <section className={styles.hero}>

            <div className={styles.content}>
                <h1>Verify Claims Instantly</h1>

                <p>
                    Check the accuracy of YouTube and Instagram videos
                    using AI-powered fact verification.
                </p>
            </div>

        </section>
    );
}

export default Hero;    