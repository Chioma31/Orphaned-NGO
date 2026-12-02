import "server-only";
import config from "@payload-config";
import { getPayload as getPayloadInstance } from "payload";

/** The Payload Local API, for use in Server Components, Route Handlers and services. */
export function getPayload() {
  return getPayloadInstance({ config });
}
