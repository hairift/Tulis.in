import { getRequestConfig } from "next-intl/server";
import { LOCAL_DEFAULT } from "@/i18n/lokal";

export default getRequestConfig(async () => {
  const locale = LOCAL_DEFAULT;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    timeZone: "Asia/Jakarta",
  };
});
