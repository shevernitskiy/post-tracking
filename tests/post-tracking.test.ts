import { afterEach, describe, expect, spyOn, test } from "bun:test";

import { PostTracking, PostTrackingError } from "../src/post-tracking.ts";

const originalFetch = globalThis.fetch;

// Records are on a single line because the parsing regex does not match newlines.
const XML_RESPONSE =
  '<?xml version="1.0" encoding="UTF-8"?><soap:Envelope><soap:Body><ns3:historyRecord><ns3:OperationAddress><ns3:Index>111024</ns3:Index><ns3:Description>Москва 24</ns3:Description></ns3:OperationAddress><ns3:OperType><ns3:Name>Приём</ns3:Name></ns3:OperType><ns3:OperAttr><ns3:Name>Единичный</ns3:Name></ns3:OperAttr><ns3:OperDate>2024-07-10T10:31:41.000Z</ns3:OperDate></ns3:historyRecord><ns3:historyRecord><ns3:OperationAddress><ns3:Index>111974</ns3:Index><ns3:Description>Казань МСЦ-3</ns3:Description></ns3:OperationAddress><ns3:OperType><ns3:Name>Обработка</ns3:Name></ns3:OperType><ns3:OperAttr><ns3:Name>Прибыло в сортировочный центр</ns3:Name></ns3:OperAttr><ns3:OperDate>2024-07-10T13:08:20.000Z</ns3:OperDate></ns3:historyRecord></soap:Body></soap:Envelope>';

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("PostTracking", () => {
  test("parses tracking history", async () => {
    const nowSpy = spyOn(Date, "now").mockReturnValue(new Date("2024-07-10T10:32:41.000Z").getTime());
    globalThis.fetch = (() => Promise.resolve(new Response(XML_RESPONSE))) as unknown as typeof fetch;

    const client = new PostTracking("login", "password");
    const history = await client.tracking(1116949696969);

    expect(history).toEqual({
      history: [
        {
          index: 111024,
          place: "Москва 24",
          operation_type: "Приём",
          operation_desc: "Единичный",
          datetime: new Date("2024-07-10T10:31:41.000Z"),
        },
        {
          index: 111974,
          place: "Казань МСЦ-3",
          operation_type: "Обработка",
          operation_desc: "Прибыло в сортировочный центр",
          datetime: new Date("2024-07-10T13:08:20.000Z"),
        },
      ],
      last_operation: "Обработка",
      duration: 60,
    });

    nowSpy.mockRestore();
  });

  test("sends SOAP request with credentials, barcode and language", async () => {
    let requestedUrl = "";
    let requestedInit: RequestInit | undefined;

    globalThis.fetch = ((input: string | URL | Request, init?: RequestInit) => {
      requestedUrl = String(input);
      requestedInit = init;
      return Promise.resolve(new Response(XML_RESPONSE));
    }) as typeof fetch;

    const client = new PostTracking("login", "password", { language: "ENG" });
    await client.tracking(1116949696969);

    expect(requestedUrl).toBe("https://tracking.russianpost.ru/rtm34");
    expect(requestedInit?.method).toBe("POST");

    const headers = new Headers(requestedInit?.headers);
    expect(headers.get("content-type")).toBe("application/soap+xml; charset=utf-8");

    const body = String(requestedInit?.body);
    expect(body).toContain("<data:Barcode>1116949696969</data:Barcode>");
    expect(body).toContain("<data:Language>ENG</data:Language>");
    expect(body).toContain("<data:login>login</data:login>");
    expect(body).toContain("<data:password>password</data:password>");
  });

  test("throws PostTrackingError when no error handler is provided", async () => {
    globalThis.fetch = (() => Promise.reject(new Error("network down"))) as unknown as typeof fetch;

    const client = new PostTracking("login", "password");
    let caught: unknown;

    try {
      await client.tracking(1116949696969);
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(PostTrackingError);
    expect((caught as Error).message).toBe("API request failure: network down");
  });

  test("calls error handler and returns empty history on error", async () => {
    globalThis.fetch = (() => Promise.reject(new Error("network down"))) as unknown as typeof fetch;

    const errors: PostTrackingError[] = [];
    const client = new PostTracking("login", "password", { language: "RUS" }, (error) => {
      errors.push(error);
    });

    const history = await client.tracking(1116949696969);

    expect(history).toEqual({ history: [], last_operation: "", duration: 0 });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toBeInstanceOf(PostTrackingError);
    expect(errors[0]?.message).toBe("API request failure: network down");
  });
});
