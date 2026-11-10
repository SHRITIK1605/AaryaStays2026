import ExcelJS from "exceljs";
import { kolkataStamp, phoneLabel } from "./query";
import type { StoredCheckIn } from "./types";

function names(files: { name: string }[]) {
  return files.map((file) => file.name).join(", ");
}

export async function checkInsWorkbook(records: StoredCheckIn[]) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Aarya Stays";
  const sheet = workbook.addWorksheet("Web check-in");
  sheet.columns = [
    { header: "Record ID", key: "id", width: 38 },
    { header: "Submitted (IST)", key: "submitted", width: 22 },
    { header: "First name", key: "firstName", width: 22 },
    { header: "Last name", key: "lastName", width: 18 },
    { header: "Gender", key: "gender", width: 24 },
    { header: "Purpose of stay", key: "purposeOfStay", width: 36 },
    { header: "Age group", key: "ageGroup", width: 14 },
    { header: "Nationality", key: "nationality", width: 18 },
    { header: "Arrival date", key: "arrivalDate", width: 16 },
    { header: "Departure date", key: "departureDate", width: 16 },
    { header: "Contact", key: "contact", width: 20 },
    { header: "WhatsApp same as contact", key: "whatsappSame", width: 26 },
    { header: "WhatsApp", key: "whatsapp", width: 20 },
    { header: "House rules accepted", key: "houseRules", width: 22 },
    { header: "Aadhaar front files", key: "aadhaarFront", width: 28 },
    { header: "Aadhaar back files", key: "aadhaarBack", width: 28 },
    { header: "Live photo", key: "livePhoto", width: 22 },
    { header: "Signature", key: "signature", width: 18 },
    { header: "Couple pic 1", key: "pic1", width: 18 },
    { header: "Couple pic 2", key: "pic2", width: 18 },
    { header: "Couple pic 3", key: "pic3", width: 18 },
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.autoFilter = { from: "A1", to: "U1" };
  sheet.views = [{ state: "frozen", ySplit: 1 }];
  for (const record of records) {
    sheet.addRow({
      id: record.id,
      submitted: kolkataStamp(record.submittedAt),
      firstName: record.firstName,
      lastName: record.lastName,
      gender: record.gender,
      purposeOfStay: record.purposeOfStay,
      ageGroup: record.ageGroup,
      nationality: record.nationality,
      arrivalDate: record.arrivalDate,
      departureDate: record.departureDate,
      contact: phoneLabel(record.contactDialCode, record.contactNumber),
      whatsappSame: record.whatsappSameAsContact ? "Yes" : "No",
      whatsapp: phoneLabel(record.whatsappDialCode, record.whatsappNumber),
      houseRules: record.houseRulesAccepted ? "Yes" : "No",
      aadhaarFront: names(record.aadhaarFront),
      aadhaarBack: names(record.aadhaarBack),
      livePhoto: record.livePhoto?.name || "",
      signature: record.signature ? "Yes" : "No",
      pic1: record.couplePics?.pic1?.name || "",
      pic2: record.couplePics?.pic2?.name || "",
      pic3: record.couplePics?.pic3?.name || "",
    });
  }
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
