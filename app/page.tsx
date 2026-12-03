import FollowLens from "./components/follow-lens";
import GlitchButton from "./components/glitch-button";
import MorphWindow from "./components/morph-window";
import MosaicTrail from "./components/mosaic-trail";
import RgbLens from "./components/rgb-lens";
import RichMosaicTrail from "./components/rich-mosaic-trail";
import SimpleGlitchButton from "./components/simple-glitch-button";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>COMPONENT LAB</p>
          <h1>コンポーネントテスト</h1>
          <p className={styles.description}>UI を並べて動きを確認するページです。</p>
        </header>

        <div className={styles.grid}>
          <section className={styles.card} aria-labelledby="morph-window-title">
            <div className={styles.cardHeader}>
              <h2 id="morph-window-title">ボタン → ウィンドウ</h2>
              <p>クリックで開き、閉じるボタンか Esc キーで戻ります。</p>
            </div>
            <div className={styles.preview}>
              <MorphWindow />
            </div>
          </section>

          <section className={styles.card} aria-labelledby="glitch-button-title">
            <div className={styles.cardHeader}>
              <h2 id="glitch-button-title">グリッチボタン</h2>
              <p>マウスを重ねるか、Tab キーでフォーカスするとノイズが走ります。</p>
            </div>
            <div className={`${styles.preview} ${styles.previewDark}`}>
              <div className={styles.glitchDemo}>
                <GlitchButton label="HOVER ME" />
              </div>
            </div>
          </section>

          <section className={styles.card} aria-labelledby="simple-glitch-button-title">
            <div className={styles.cardHeader}>
              <h2 id="simple-glitch-button-title">シンプルなグリッチボタン</h2>
              <p>文字を一枚重ねてずらす、最小構成の例です。</p>
            </div>
            <div className={`${styles.preview} ${styles.previewDark}`}>
              <div className={styles.glitchDemo}>
                <SimpleGlitchButton label="HOVER ME" />
              </div>
            </div>
          </section>

          <section className={styles.card} aria-labelledby="follow-lens-title">
            <div className={styles.cardHeader}>
              <h2 id="follow-lens-title">カーソル追従レンズ</h2>
              <p>カーソルを動かすと、レンズ越しのグリッドが曲がります。</p>
            </div>
            <div className={`${styles.preview} ${styles.previewLens}`}>
              <FollowLens />
            </div>
          </section>

          <section className={styles.card} aria-labelledby="rgb-lens-title">
            <div className={styles.cardHeader}>
              <h2 id="rgb-lens-title">RGB レンズ</h2>
              <p>太い文字と縦線の輪郭で、赤・緑・青のずれを確認できます。</p>
            </div>
            <div className={`${styles.preview} ${styles.previewLens}`}>
              <RgbLens />
            </div>
          </section>

          <section className={styles.card} aria-labelledby="mosaic-trail-title">
            <div className={styles.cardHeader}>
              <h2 id="mosaic-trail-title">カーソルモザイク</h2>
              <p>カーソルの周囲だけが崩れ、カードを離れると元に戻ります。</p>
            </div>
            <div className={`${styles.preview} ${styles.previewLens}`}>
              <MosaicTrail />
            </div>
          </section>

          <section className={styles.card} aria-labelledby="rich-mosaic-trail-title">
            <div className={styles.cardHeader}>
              <h2 id="rich-mosaic-trail-title">リッチなカーソルモザイク</h2>
              <p>色片が散り、短い残像を残してから元の絵に戻ります。</p>
            </div>
            <div className={`${styles.preview} ${styles.previewLens}`}>
              <RichMosaicTrail />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
