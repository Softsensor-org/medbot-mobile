import { BaseApiService } from "./BaseApiService";
import type { LabelExtractionResponse } from "../types/product-label";
import type {
  Product,
  UserProduct,
  UserProductCreate,
  SafetyAssessmentRequest,
  SafetyAssessmentResponse,
} from "../types/medical";

class ProductsApiService extends BaseApiService {
  constructor() {
    super("/api/v1/products");
  }

  async extractLabel(imageBase64: string, autoCreate = false): Promise<LabelExtractionResponse> {
    return this.post<LabelExtractionResponse>("/extract-label", {
      // Expo returns the base64 payload without the data URL prefix, while
      // msrv passes this directly to a vision model and requires a data URL.
      image_base64: imageBase64.startsWith("data:image/")
        ? imageBase64
        : `data:image/jpeg;base64,${imageBase64}`,
      auto_create: autoCreate,
    });
  }

  async getProducts(): Promise<Product[]> {
    return this.get<Product[]>("/");
  }

  async getProduct(productId: number): Promise<Product> {
    return this.get<Product>(`/${productId}`);
  }

  async getUserProducts(): Promise<UserProduct[]> {
    return this.get<UserProduct[]>("/inventory");
  }

  async addUserProduct(payload: UserProductCreate): Promise<UserProduct> {
    return this.post<UserProduct>("/inventory", payload);
  }

  async removeUserProduct(userProductId: number): Promise<void> {
    return this.delete<void>(`/inventory/${userProductId}`);
  }

  async checkSafety(req: SafetyAssessmentRequest): Promise<SafetyAssessmentResponse> {
    return this.post<SafetyAssessmentResponse>("/safety-check", req);
  }
}

export const productsApi = new ProductsApiService();
