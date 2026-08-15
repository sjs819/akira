import { IntentRouter } from "./IntentRouter";

const router = new IntentRouter();

const tests = [
  "scan example.com for open ports",
  "find subdomains of example.com",
  "check website technology",
  "generate payload",
  "hello how are you"
];

for (const test of tests) {
  console.log("\nINPUT:", test);
  console.log(router.route(test));
}
