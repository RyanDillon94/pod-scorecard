import { Share } from "react-native";

/** Hands the backup text to the phone's share sheet, to save to Files, Notes or an email. False when the person cancels. */
export async function shareBackup(text: string): Promise<boolean> {
  const result = await Share.share({ message: text, title: "Pod Notes backup" });
  return result.action !== Share.dismissedAction;
}
