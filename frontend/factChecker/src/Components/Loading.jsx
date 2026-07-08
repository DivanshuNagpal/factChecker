import styles from "./Loading.module.css";

function Loading() {

    return (

        <section className={styles.loading}>

            <div className={styles.spinner}></div>

            <h2>Fact Checking...</h2>

            <p>Extracting audio from video...</p>

        </section>

    );

}

export default Loading;