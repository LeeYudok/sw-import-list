// 번들러가 처리하는 import 형식의 타입 선언.
declare module "*.jsonl" {
  const text: string;
  export default text;
}

declare module "*.css";

declare module "*.svg" {
  const src: string;
  export default src;
}
