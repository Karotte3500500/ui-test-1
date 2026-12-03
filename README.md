# Next.js アプリ

トップページは、UI コンポーネントをカードに並べて操作するためのテスト画面です。ボタンからウィンドウへ変わる `MorphWindow`、ホバー時にノイズが走る `GlitchButton`、その簡易版 `SimpleGlitchButton`、カーソルに追従する `FollowLens` と `RgbLens`、背景が崩れる `MosaicTrail` と `RichMosaicTrail` を配置しています。

`MorphWindow` は `app/components/morph-window.tsx` から利用できます。`buttonLabel` と `children` で表示内容を変更でき、未指定時は「こんにちは」を表示します。

`GlitchButton` は `app/components/glitch-button.tsx` から利用できます。`label` と通常のボタン属性を指定できます。

`SimpleGlitchButton` は `app/components/simple-glitch-button.tsx` から利用できます。仕組みを追いやすいよう、実装にはコメントを付けています。

`FollowLens` は `app/components/follow-lens.tsx` から利用できます。Canvas でグリッド線を曲げ、レンズ越しの歪みを表現します。

`RgbLens` は `app/components/rgb-lens.tsx` から利用できます。高コントラストのテストパターンをレンズ内で歪ませ、RGB の各色を少しずつずらして描きます。

`MosaicTrail` は `app/components/mosaic-trail.tsx` から利用できます。カーソル周辺だけ背景をモザイク状に描き直し、離れると元画像を表示します。

`RichMosaicTrail` は `app/components/rich-mosaic-trail.tsx` から利用できます。粒の大きさ、散り、残像、RGB の縁を重ね、離れた際に外側から元の背景を復元します。

```bash
npm install
npm run dev
```

開発サーバーを起動したら、http://localhost:3000 を開いてください。
