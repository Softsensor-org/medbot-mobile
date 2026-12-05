import React from "react";
import { Alert } from "react-native";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import LabelScanScreen from "../app/(auth)/label-scan";

const mockPick = jest.fn();
const mockExtract = jest.fn();

jest.mock("expo-camera", () => ({
  useCameraPermissions: () => [{ granted: false }, jest.fn()],
}));
jest.mock("expo-image-picker", () => ({
  launchImageLibraryAsync: () => mockPick(),
  MediaTypeOptions: { Images: "Images" },
}));
jest.mock("expo-router", () => ({ useRouter: () => ({ back: jest.fn() }) }));
jest.mock("expo-haptics", () => ({}));
jest.mock("@expo/vector-icons", () => ({ MaterialIcons: () => null }));
jest.mock("../src/hooks/useCameraQuality", () => ({ useCameraQuality: () => ({}) }));
jest.mock("../src/hooks/useLabelExtraction", () => ({
  useLabelExtraction: () => ({ mutateAsync: mockExtract }),
  useAddUserProduct: () => ({ isPending: false }),
}));

it("recovers from an unreadable gallery photo and lets the patient scan another label", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  mockPick.mockResolvedValueOnce({ canceled: false, assets: [{ uri: "empty" }] })
    .mockResolvedValueOnce({ canceled: false, assets: [{ uri: "label", base64: "YWJj", width: 1, height: 1 }] });
  mockExtract.mockResolvedValueOnce({
    extraction: { product_name: "Example", confidence: 0.3, ingredients: [], warnings: [], active_compounds: [] },
    interaction_flags: [],
    product_id: null,
  });
  const screen = render(<LabelScanScreen />);
  fireEvent.press(screen.getByText("Choose from Gallery"));
  await waitFor(() => expect(alert).toHaveBeenCalledWith("Photo unavailable", expect.any(String)));
  expect(mockExtract).not.toHaveBeenCalled();
  fireEvent.press(screen.getByText("Choose from Gallery"));
  fireEvent.press(await screen.findByText("Analyze"));
  expect(await screen.findByText("Example")).toBeTruthy();
  expect(mockExtract).toHaveBeenCalledWith("YWJj");
  expect(screen.queryByText("Add to My Products")).toBeNull();
  fireEvent.press(screen.getByText("Scan Another"));
  expect(screen.getByText("Choose from Gallery")).toBeTruthy();
  alert.mockRestore();
});
