/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  CompanyDto,
  CompanyUpsertBody,
  PaginationResult,
  TDispatcher,
  TCustomer,
  TDriver,
  tDriverHiring,
  TLoadSummary,
  TLoadClaimType,
  TLoadClaimsResponse,
  TTrucksSummaryResponse,
  TTruckSummaryResponse,
  TTruckWithSummary,
  TOwnerOperator,
  OwnerOperatorStatus,
  ApplicantFileTicket,
  ApplicantStats,
  CompanyRecruitmentSettings,
  InvestorsResponse,
  InvestorTruckAssignmentPayload,
  InvestorTrucksResponse,
} from "@/types/globalTypes";
import { api } from "../api/baseApi";
import {
  GetSinglePaletteResponse,
  TGetPaletteResponse,
  TPaletteConfig,
  TUpdatePaletteRequest,
} from "@/types/themeType";
import { TTimeOffs } from "@/types/driverType";
import {
  ApiResponse,
  Conversation,
  MarkSeenResponse,
  Message,
} from "@/types/chatType";
import { MaintenanceCenterForm } from "@/components/truck/centermaintenance/createEditModal";



export const apiSlice = api.injectEndpoints({
  endpoints: (builder) => ({
    // ! ========== Loads Methods ==========
    getLoads: builder.query({
      query: ({ page = 1, limit = 10 }) =>
        `/api/v1/loads?page=${page}&limit=${limit}`,
      providesTags: ["Loads", "Drivers", "Trucks"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getAllLoads: builder.query({
      query: () => `/api/v1/loads`,
      providesTags: ["Loads"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getLoadClaims: builder.query<
      TLoadClaimsResponse,
      { claimType?: TLoadClaimType; keyword?: string; page?: number; limit?: number } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.page) {
          queryParams.set("page", String(params.page));
        }
        if (params?.limit) {
          queryParams.set("limit", String(params.limit));
        }
        if (params?.claimType) {
          queryParams.set("claimType", params.claimType);
        }
        if (params?.keyword) {
          queryParams.set("keyword", params.keyword);
        }
        const query = queryParams.size ? `?${queryParams.toString()}` : "";

        return `/api/v1/loads/claims${query}`;
      },
      providesTags: ["Loads"],
    }),

    // ! ========== Service Centers ==========
    getServiceCenters: builder.query({
      query: ({ page, limit }) => {
        const params: string[] = [];
        if (page) params.push(`page=${page}`);
        if (limit) params.push(`limit=${limit}`);

        const queryString = params.length ? `?${params.join("&")}` : "";
        return `/api/v1/service-centers${queryString}`;
      },
      providesTags: ["centermaintenance"],
    }),

    createServiceCenter: builder.mutation({
      query: (body: MaintenanceCenterForm) => ({
        url: `/api/v1/service-centers`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["centermaintenance"],
    }),

    updateServiceCenter: builder.mutation({
      query: ({ id, body }: { id: string; body: MaintenanceCenterForm }) => ({
        url: `/api/v1/service-centers/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["centermaintenance"],
    }),

    deleteServiceCenter: builder.mutation({
      query: (id: string) => ({
        url: `/api/v1/service-centers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["centermaintenance"],
    }),
    // verify Email 
    verifyEmail: builder.mutation<any, { email: string; code: string }>({
      query: (body) => ({
        url: "/api/v1/auth/verify-email",
        method: "POST",
        body,
      }),
    }),

    resendVerificationCode: builder.mutation<any, { email: string }>({
      query: (body) => ({
        url: "/api/v1/auth/resend-verification-code",
        method: "POST",
        body,
      }),
    }),

    // -----settings -----
    getSettings: builder.query<
      {
        data: {
          repairPerMile: number | null;
          insurancePerMile: number | null;
        };
        raw: Array<{ id: string; key: "repairPerMile" | "insurancePerMile"; value: number }>;
      },
      void
    >({
      query: () => `/api/v1/settings`,
      providesTags: ["Settings"],
      transformResponse: (response: any) => {
        const raw = Array.isArray(response?.data) ? response.data : [];

        const repair = raw.find((x: any) => x.key === "repairPerMile")?.value ?? null;
        const insurance = raw.find((x: any) => x.key === "insurancePerMile")?.value ?? null;

        return {
          raw: raw.map((x: any) => ({
            id: String(x._id ?? x.id),
            key: x.key,
            value: Number(x.value),
          })),
          data: {
            repairPerMile: repair != null ? Number(repair) : null,
            insurancePerMile: insurance != null ? Number(insurance) : null,
          },
        };
      },
    }),
    createSetting: builder.mutation<any, { key: "repairPerMile" | "insurancePerMile"; value: number }>({
      query: (body) => ({
        url: `/api/v1/settings`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Settings"],
    }),
    updateSetting: builder.mutation<
      any,
      { id: string; key: "repairPerMile" | "insurancePerMile"; value: number }
    >({
      query: ({ id, key, value }) => ({
        url: `/api/v1/settings/${id}`,
        method: "PATCH",
        body: { key, value },
      }),
      invalidatesTags: ["Settings"],
    }),
    // login 
    logIn: builder.mutation<
      any,
      {
        email: string; password: string;
        // rememberMe: boolean
      }
    >({
      query: (body) => ({
        url: `/api/v1/auth/logIn`,
        method: "POST",
        body,
        credentials: "include",
      }),
    }),

    sendResetCode: builder.mutation<any, { email: string }>({
      query: (body) => ({
        url: `/api/v1/forgetpassword/sendResetCode`,
        method: "POST",
        body,
      }),
    }),
    resendResetCode: builder.mutation<any, { email: string }>({
      query: (body) => ({
        url: `/api/v1/forgetpassword/resendResetCode`,
        method: "POST",
        body,
      }),
    }),
    verifyResetCode: builder.mutation<any, { resetCode: string }>({
      query: (body) => ({
        url: `/api/v1/forgetpassword/verifyResetCode`,
        method: "POST",
        body,
      }),
    }),
    resetPassword: builder.mutation<
      any,
      { email: string; newPassword: string; confirmNewPassword: string }
    >({
      query: (body) => ({
        url: `/api/v1/forgetpassword/resetPassword`,
        method: "PUT",
        body,
      }),
    }),
    // ! ========== Companies ==========
    getCompanies: builder.query<
      {
        data: CompanyDto[];
        totalCompanies?: number;
        totalUsers?: number;
        paginationResult?: PaginationResult;
      },
      { page?: number; limit?: number }
    >({
      query: ({ page, limit }) => {
        const params: string[] = [];
        if (page) params.push(`page=${page}`);
        if (limit) params.push(`limit=${limit}`);

        const queryString = params.length ? `?${params.join("&")}` : "";
        return `/api/v1/companies${queryString}`;
      },
      transformResponse: (response: any) => {
        const raw = Array.isArray(response?.data) ? response.data : [];

        const sorted = [...raw].sort((a: any, b: any) => {
          const da = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
          const db = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
          return da - db;
        });

        return {
          ...response,
          data: sorted.map((company: any) => ({
            id: String(company._id ?? company.id),
            name: company.name ?? "",
            email: company.email ?? "",
            phone: company.phone ?? "",
            usersCount: company.usersCount ?? 0,
            active: Boolean(company.active),
            createdAt: company.createdAt,
          })),
        };
      },

      providesTags: ["companies"],
    }),

    updateactivationcompany: builder.mutation<any, { id: string; active: boolean }>({
      query: ({ id, active }) => ({
        url: `/api/v1/companies/activate/${id}`,
        method: "PATCH",
        body: { active },
      }),
      invalidatesTags: [{ type: "companies", id: "LIST" }],
    }),

    updatedeactivationcompany: builder.mutation<any, { id: string; active: boolean }>({
      query: ({ id, active }) => ({
        url: `/api/v1/companies/deactivate/${id}`,
        method: "PATCH",
        body: { active },
      }),
      invalidatesTags: [{ type: "companies", id: "LIST" }],
    }),
    createCompany: builder.mutation<any, CompanyUpsertBody>({
      query: (body) => ({
        url: `/api/v1/companies`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["companies"],
    }),

    updateCompany: builder.mutation<any, { id: string; body: Partial<CompanyUpsertBody> }>({
      query: ({ id, body }) => ({
        url: `/api/v1/companies/${id}`,
        method: "PATCH",
        body,
      }),

      invalidatesTags: (r, e, arg) => [{ type: "companies", id: arg.id }],
    }),
    deleteCompany: builder.mutation<any, string | number>({
      query: (id) => ({
        url: `/api/v1/companies/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["companies"],
    }),

    // ! ========== Driver Applicants ==========
    getDriverApplicants: builder.query<
      {
        data: tDriverHiring[];
        paginationResult?: PaginationResult;
        stats?: ApplicantStats;
        results?: number;
        message?: string;
      },
      {
        page?: number;
        limit?: number;
        status?: string;
        keyword?: string;
        experienceYearsGte?: number;
      }
    >({
      query: ({ page, limit, status, keyword, experienceYearsGte }) => {
        const params = new URLSearchParams();
        if (page) params.set("page", String(page));
        if (limit) params.set("limit", String(limit));
        if (status) params.set("status", status);
        if (keyword) params.set("keyword", keyword);
        if (experienceYearsGte !== undefined) {
          params.set("experienceYears[gte]", String(experienceYearsGte));
        }
        const queryString = params.size ? `?${params.toString()}` : "";
        return `/api/v1/driver-applicants${queryString}`;
      },
      providesTags: ["Hiring Drivers"],
    }),
    getDriverApplicantsWithFilter: builder.query<
      {
        data: tDriverHiring[];
        paginationResult?: PaginationResult;
        stats?: any;
      },
      {
        from?: string;
        to?: string;
        page?: number;
        limit?: number;
      }
    >({
      query: ({ from, to, page, limit }) => {
        const params: string[] = [];

        if (from) params.push(`from=${from}`);
        if (to) params.push(`to=${to}`);
        if (page) params.push(`page=${page}`);
        if (limit) params.push(`limit=${limit}`);

        const queryString = params.length ? `?${params.join("&")}` : "";

        return `/api/v1/driver-applicants/filter${queryString}`;
      },

      providesTags: ["Hiring Drivers"],
    }),
    getDriverApplicantById: builder.query<
      {
        data: tDriverHiring;
      },
      string
    >({
      query: (id) => `/api/v1/driver-applicants/${id}`,
      providesTags: (_result, _error, id) => [
        { type: "Hiring Drivers", id },
      ],
    }),
    updateDriverApplicant: builder.mutation<
      any,
      {
        id: string;
        body:
          | FormData
          | {
              status?: string;
              notes?: string;
              reminder?: {
                date?: string;
                time?: string;
                reason?: string;
                isDone?: boolean;
              };
            };
      }
    >({
      query: ({ id, body }) => ({
        url: `/api/v1/driver-applicants/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Hiring Drivers"],
    }),

    getApplicantFileTicket: builder.mutation<
      ApplicantFileTicket,
      string
    >({
      query: (id) => ({
        url: `/api/v1/files/${id}/ticket`,
        method: "POST",
      }),
    }),

    getCompanyRecruitment: builder.query<
      { data: CompanyRecruitmentSettings },
      string | void
    >({
      query: (companyId) =>
        companyId
          ? `/api/v1/companies/${encodeURIComponent(companyId)}/recruitment`
          : "/api/v1/companies/recruitment",
      providesTags: ["Recruitment"],
    }),

    updateCompanyRecruitment: builder.mutation<
      { data: CompanyRecruitmentSettings },
      {
        enabled?: boolean;
        ownerOperatorEnabled?: boolean;
        companyId?: string;
      }
    >({
      query: ({ enabled, ownerOperatorEnabled, companyId }) => ({
        url: companyId
          ? `/api/v1/companies/${encodeURIComponent(companyId)}/recruitment`
          : "/api/v1/companies/recruitment",
        method: "PATCH",
        body: enabled !== undefined
          ? { enabled }
          : { ownerOperatorEnabled },
      }),
      invalidatesTags: ["Recruitment"],
    }),

    // ! ========== Owner Operators =============
    getOwnerOperators: builder.query<
      { data: TOwnerOperator[]; paginationResult?: PaginationResult },
      {
        page?: number;
        limit?: number;
        status?: OwnerOperatorStatus;
        keyword?: string;
        sort?: string;
        companyId?: string;
      }
    >({
      query: ({ page, limit, status, keyword, sort, companyId }) => {
        const params = new URLSearchParams();
        if (page) params.set("page", String(page));
        if (limit) params.set("limit", String(limit));
        if (status) params.set("status", status);
        if (keyword) params.set("keyword", keyword);
        if (sort) params.set("sort", sort);
        if (companyId) params.set("companyId", companyId);
        const queryString = params.toString();
        return `/api/v1/owner-operators${queryString ? `?${queryString}` : ""}`;
      },
      providesTags: ["Owner Operators"],
    }),
    createOwnerOperator: builder.mutation<any, Partial<TOwnerOperator> & { companyId?: string }>({
      query: (body) => ({
        url: "/api/v1/owner-operators",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Owner Operators"],
    }),
    updateOwnerOperator: builder.mutation<any, { id: string; body: Partial<TOwnerOperator> }>({
      query: ({ id, body }) => ({
        url: `/api/v1/owner-operators/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Owner Operators"],
    }),
    updateOwnerOperatorStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/api/v1/owner-operators/status/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Owner Operators"],
    }),
    deleteOwnerOperator: builder.mutation<any, string>({
      query: (id) => ({
        url: `/api/v1/owner-operators/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Owner Operators"],
    }),

    // ! ========== Repairs ==========
    getRepairs: builder.query<any, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 }: { page?: number; limit?: number } = {}) =>
        `/api/v1/repairs?page=${page}&limit=${limit}`,
      providesTags: ["Repairs"],
      keepUnusedDataFor: 60 * 60,
    }),

    getSingleRepair: builder.query({
      query: (id: string) => `/api/v1/repairs/${id}`,
      providesTags: (result, error, id) => [{ type: "Repairs", id }],
    }),

    createRepair: builder.mutation({
      query: (body: FormData) => ({
        url: `/api/v1/repairs`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Repairs"],
    }),

    updateRepair: builder.mutation({
      query: ({ id, body }: { id: string; body: FormData }) => ({
        url: `/api/v1/repairs/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Repairs", id },
        "Repairs",
      ],
    }),

    // ! ========== Loads Using Id ==========
    getLoadById: builder.query({
      query: (loadId) => `/api/v1/loads?keyword=${encodeURIComponent(loadId)}`,
      providesTags: (result, error, loadId) => [{ type: "Loads", id: loadId }],
    }),

    getLoadByMongoId: builder.query({
      query: (_id) => `/api/v1/loads?_id=${_id}`,
      providesTags: (result, error, _id) => [{ type: "Loads", id: _id }],
    }),

    getLoadsWithFilter: builder.query({
      query: ({ from, to, page, limit }) => {
        const params = [`page=${page}`, `limit=${limit}`];
        if (from) params.push(`from=${from}`);
        if (to) params.push(`to=${to}`);
        const queryString = params.join("&");
        return `/api/v1/loads?${queryString}`;
      },
      providesTags: ["Loads"],
    }),

    createLoads: builder.mutation({
      query: (formData) => ({
        url: `/api/v1/loads`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Loads"],
    }),

    updateLoads: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/api/v1/loads/update/${id}`,
        method: "PATCH",
        body: formData,
      }),
      invalidatesTags: ["Loads"],
    }),

    updateLoadsStatus: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/loads/status/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Loads"],
    }),

    updateDetentionLayoverStatus: builder.mutation<
      any,
      {
        loadId: string;
        recordId: string;
        status: "requested" | "paid" | "refused";
      }
    >({
      query: ({ loadId, recordId, status }) => ({
        url: `/api/v1/loads/${loadId}/detention-layovers/${recordId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Loads"],
    }),

    // ! ========== Documents ==========
    uploadDocuments: builder.mutation({
      query: ({ formData }) => ({
        url: `/api/v1/loads`,
        method: "POST",
        body: formData,
      }),
    }),

    // ! ========== Drivers ==========
    getDrivers: builder.query({
      query: (params?: { page?: number; limit?: number }) => {
        let url = `/api/v1/drivers?status=available`;

        if (params?.page) {
          url += `&page=${params.page}`;
        }
        if (params?.limit) {
          url += `&limit=${params.limit}`;
        }

        return url;
      },
      providesTags: ["Drivers"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getDriversLazy: builder.mutation({
      query: (params?: { page?: number; limit?: number }) => {
        let url = `/api/v1/drivers?status=available`;

        if (params?.page) {
          url += `&page=${params.page}`;
        }
        if (params?.limit) {
          url += `&limit=${params.limit}`;
        }

        return url;
      },
      invalidatesTags: ["Drivers"],
    }),

    getUserDriverRole: builder.query({
      query: (email) => {
        const url = `/api/v1/adminDashboard`;
        const params = [];
        if (email) params.push(`&email=${email}`);
        return url;
      },
      providesTags: ["Drivers"],
    }),

    getDriversWithPagination: builder.query<
      any,
      { page: number; limit: number; status?: string }
    >({
      query: ({ page, limit, status }) => ({
        url: "/api/v1/drivers",
        params: {
          page,
          limit,
          ...(status ? { status } : {}),
        },
      }),
      providesTags: ["Drivers"],
    }),

    getAllDrivers: builder.query<{ data: TDriver[] }, void>({
      query: () => `/api/v1/drivers`,
      providesTags: ["Drivers"],
    }),

    getDriverByDriverId: builder.query<
      {
        data: TDriver[] | TDriver;
        paginationResult?: any;
        stats?: any;
      },
      string
    >({
      query: (driverId) =>
        `/api/v1/drivers?keyword=${encodeURIComponent(driverId)}`,
      providesTags: (result, error, driverId) => [
        { type: "Drivers", id: driverId },
      ],
    }),


    getDriverById: builder.query<{ data: TDriver }, string>({
      query: (id) => `/api/v1/drivers/${id}`,
      providesTags: ["Drivers"],
    }),

    getDriverWithFilter: builder.query({
      query: ({ from, to, page, limit }) => {
        const params = [`page=${page}`, `limit=${limit}`];
        if (from) params.push(`from=${from}`);
        if (to) params.push(`to=${to}`);
        const queryString = params.join("&");
        return `/api/v1/drivers?${queryString}`;
      },
      providesTags: ["Drivers"],
    }),

    getDriverEmails: builder.query({
      query: () => `/api/v1/drivers?fields=email`,
      providesTags: ["Drivers"],
    }),

    getSpecificDriverSummary: builder.query<{ data: TLoadSummary }, string>({
      query: (id) => `/api/v1/summary/driver/${id}`,
      providesTags: (result, error, id) => [{ type: "DriverSummary", id }],
    }),

    getDriverSummaryWithFilter: builder.query({
      query: ({ id, from, to }) => {
        const params = new URLSearchParams();
        if (from) params.append("from", from);
        if (to) params.append("to", to);
        return `/api/v1/summary/driver/${id}?${params.toString()}`;
      },
      providesTags: ["DriverSummary"],
    }),

    createDriver: builder.mutation<{ data: TDriver }, Partial<TDriver>>({
      query: (body) => ({
        url: `/api/v1/drivers`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Drivers"],
    }),

    updateDriver: builder.mutation<{ data: TDriver }, { id: string; body: FormData }>({
      query: ({ id, body }) => ({
        url: `/api/v1/drivers/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Drivers"],
    }),

    deleteDriver: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/api/v1/drivers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Drivers"],
    }),

    // ! ========== Time Off ==========
    getAllTimeOffs: builder.query({
      query: ({ page = 1, limit = 10 }) =>
        `/api/v1/driver-dashboard/time-off/all?page=${page}&limit=${limit}`,
      providesTags: (result) =>
        result
          ? [
            ...result.data.map(({ id }: { id: string }) => ({
              type: "TimeOffs" as const,
              id,
            })),
            { type: "TimeOffs", id: "LIST" },
          ]
          : [{ type: "TimeOffs", id: "LIST" }],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getFilterTimeOffs: builder.query({
      query: ({ from, to, page = 1, limit = 10 }) => {
        const params = [`page=${page}`, `limit=${limit}`];
        if (from) params.push(`from=${from}`);
        if (to) params.push(`to=${to}`);
        const queryString = params.join("&");
        return `/api/v1/driver-dashboard/time-off/all?${queryString}`;
      },
      providesTags: (result) =>
        result
          ? [
            ...result.data.map(({ id }: { id: string }) => ({
              type: "TimeOffs" as const,
              id,
            })),
            { type: "TimeOffs", id: "LIST" },
          ]
          : [{ type: "TimeOffs", id: "LIST" }],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getSpecificTimeOffs: builder.query<{ data: TTimeOffs }, string>({
      query: (requestId) =>
        `/api/v1/driver-dashboard/time-off/all?requestId=${requestId}`,
      providesTags: (result, error, requestId) => [
        { type: "TimeOffs", requestId },
      ],
    }),

    updateTimeOffStatus: builder.mutation<
      TTimeOffs,
      { id: string; body: { status: "approved" | "rejected"; adminNote?: string } }
    >({
      query: ({ id, body }) => ({
        url: `/api/v1/driver-dashboard/time-off/status/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "TimeOffs", id: "LIST" }],
    }),

    // ! ========== Trucks ==========
    getTruckPreview: builder.query<
      { data?: Record<string, unknown> } & Record<string, unknown>,
      {
        truckId: string;
        distanceMiles?: number;
        pricePerMile?: number;
        totalPrice?: number;
        from?: string;
        to?: string;
      }
    >({
      query: ({
        truckId,
        distanceMiles,
        pricePerMile,
        totalPrice,
        from,
        to,
      }) => ({
        url: `/api/v1/summary/truck/${truckId}/preview`,
        method: "GET",
        params: {
          distanceMiles,
          pricePerMile,
          totalPrice,
          from,
          to,
        },
      }),
    }),

    getTrucks: builder.query({
      query: () => `/api/v1/trucks?status=available`,
      providesTags: ["Trucks"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),
    getAllTruck: builder.query({
      query: () => `/api/v1/trucks`,
      providesTags: ["Trucks"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),
    getRepairById: builder.query<{ data: any }, string>({
      query: (id) => `/api/v1/repairs/${id}`,
      providesTags: ["Repairs"],
    }),
    getTrucksWithPagination: builder.query({
      query: ({ page = 1, limit = 10 }) =>
        `/api/v1/trucks?page=${page}&limit=${limit}`,
      providesTags: ["Trucks"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getAllTrucks: builder.query({
      query: (arg?: { sort?: string }) => {
        const params = new URLSearchParams();
        if (arg?.sort) params.append("sort", arg.sort);
        return `/api/v1/trucks${params.toString() ? `?${params.toString()}` : ""}`;
      },
      providesTags: ["Trucks"],
    }),

    getAllTrucksUnUsed: builder.query<any, { unusedTrucks?: boolean }>({
      query: ({ unusedTrucks }) => ({
        url: "/trucks",
        method: "GET",
        params: { unusedTrucks },
      }),
    }),

    getTruckDispatchers: builder.query<
      unknown,
      {
        page?: number;
        limit?: number;
        keyword?: string;
        unusedTrucks?: boolean;
      }
    >({
      query: ({ page = 1, limit = 10, keyword, unusedTrucks }) => ({
        url: "/api/v1/truck-dispatchers",
        method: "GET",
        params: { page, limit, keyword, unusedTrucks },
      }),
      providesTags: ["TruckDispatchers"],
    }),

    getMyTruckAssignments: builder.query<unknown, void>({
      query: () => "/api/v1/truck-dispatchers/my-trucks",
      providesTags: ["TruckDispatchers"],
    }),

    getTruckDispatcherById: builder.query<unknown, string>({
      query: (id) => `/api/v1/truck-dispatchers/${id}`,
      providesTags: ["TruckDispatchers"],
    }),

    getTruckAssignmentsByDispatcherId: builder.query<unknown, string>({
      query: (dispatcherId) =>
        `/api/v1/truck-dispatchers/dispatcher/${dispatcherId}`,
      providesTags: ["TruckDispatchers"],
    }),

    createTruckDispatcher: builder.mutation<
      unknown,
      { truckId: string; dispatcherId: string; notes?: string }[]
    >({
      query: (body) => ({
        url: "/api/v1/truck-dispatchers",
        method: "POST",
        body,
      }),
      invalidatesTags: ["TruckDispatchers"],
    }),

    updateTruckDispatcher: builder.mutation<
      unknown,
      {
        id: string;
        truckId: string;
        dispatcherId: string;
        status: "active" | "inactive";
        notes?: string;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/api/v1/truck-dispatchers/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["TruckDispatchers"],
    }),

    updateTruckDispatcherAssignment: builder.mutation<
      unknown,
      {
        assignmentId: string;
        dispatcherId?: string;
        status?: "active" | "inactive";
        notes?: string;
        currentLocation?: string;
      }
    >({
      query: ({ assignmentId, ...body }) => ({
        url: `/api/v1/truck-dispatchers/${assignmentId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["TruckDispatchers"],
    }),

    updateMyTruckAssignment: builder.mutation<
      unknown,
      {
        assignmentId: string;
        notes?: string;
        currentLocation?: string;
      }
    >({
      query: ({ assignmentId, ...body }) => ({
        url: `/api/v1/truck-dispatchers/my-trucks/${assignmentId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["TruckDispatchers"],
    }),

    updateMyTruckAssignmentAdmin: builder.mutation<
      unknown,
      {
        assignmentId: string;
        notes: string;
        currentLocation: string;
      }
    >({
      query: ({ assignmentId, ...body }) => ({
        url: `/api/v1/truck-dispatchers/my-trucks/${assignmentId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["TruckDispatchers"],
    }),

    getTruckWithSearch: builder.query({
      query: ({ from, to, page, limit }) => {
        const params = [`page=${page}`, `limit=${limit}`];
        if (from) params.push(`from=${from}`);
        if (to) params.push(`to=${to}`);
        const queryString = params.join("&");
        return `/api/v1/drivers?${queryString}`;
      },
      providesTags: ["Trucks"],
    }),

    getTruckSummary: builder.query<
      TTrucksSummaryResponse,
      { from?: string; to?: string; sort?: string } | void
    >({
      query: (args) => {
        const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
        const params = new URLSearchParams({
          from: args?.from ?? today,
          to: args?.to ?? today,
          sort: args?.sort ?? "revenue",
        });

        return `/api/v1/summary/truck?${params.toString()}`;
      },

      providesTags: (result) =>
        result
          ? [
            ...result.data.trucksSummary.map((t: TTruckWithSummary) => ({
              type: "Trucks" as const,
              id: t.id,
            })),
            { type: "TruckSummary", id: "LIST" },
          ]
          : [{ type: "TruckSummary", id: "LIST" }],

      keepUnusedDataFor: 60 * 60,
    }),

    getSpecificTruckSummary: builder.query<{ data: TTruckSummaryResponse }, string>({
      query: (id) => `/api/v1/summary/truck/${id}`,
      providesTags: (result, error, id) => [{ type: "TruckSummary", id }],
      keepUnusedDataFor: 60 * 60,
    }),

    getTruckBytruckNumber: builder.query({
      query: (truckNumber) => `/api/v1/trucks?truckNumber=${truckNumber}`,
      providesTags: (result, error, truckNumber) => [
        { type: "Trucks", truckNumber },
      ],
    }),

    getTruckSummaryWithFilter: builder.query<
      { data: TTruckSummaryResponse },
      { id: string; from?: string; to?: string }
    >({
      query: ({ id, from, to }) => {
        const params = new URLSearchParams();
        if (from) params.append("from", from);
        if (to) params.append("to", to);
        return `/api/v1/summary/truck/${id}?${params.toString()}`;
      },
      providesTags: (result, error, { id }) => [{ type: "TruckSummary", id }],
      keepUnusedDataFor: 60 * 60,
    }),

    getAllTruckSummaryWithFilter: builder.query<TTruckSummaryResponse, { from?: string; to?: string }>({
      query: ({ from, to }) => {
        const params = new URLSearchParams();
        if (from) params.append("from", from);
        if (to) params.append("to", to);
        // params.append("sort", "revenue");
        return `/api/v1/summary/truck?${params.toString()}`;
      },
      providesTags: ["TruckSummary"],
      keepUnusedDataFor: 60 * 60,
    }),

    getTruckGraphSummary: builder.query<TTrucksSummaryResponse, { from?: string; to?: string }>({
      query: ({ from, to }) => {
        const params = new URLSearchParams();
        if (from) params.append("from", from);
        if (to) params.append("to", to);
        return `/api/v1/summary/truck?${params.toString()}`;
      },
      providesTags: ["TruckSummary"],
      keepUnusedDataFor: 60 * 60,
    }),

    getTruckByTruckId: builder.query({
      query: (keyword) =>
        `/api/v1/trucks?keyword=${encodeURIComponent(keyword)}`,
      providesTags: ["Trucks"],
    }),
    getTruckById: builder.query({
      query: (id) => `/api/v1/trucks/${id}`,
      providesTags: ["Trucks"],
    }),

    createTruck: builder.mutation({
      query: (body) => ({ url: "/api/v1/trucks", method: "POST", body }),
      invalidatesTags: [
        { type: "Trucks", id: "LIST" },
        { type: "TruckSummary", id: "LIST" },
      ],
    }),

    updateTruck: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/trucks/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Trucks", id },
        { type: "Trucks", id: "LIST" },
        { type: "TruckSummary", id: "LIST" },
        { type: "TruckSummary", id },
      ],
    }),

    deleteTruck: builder.mutation({
      query: (id) => ({ url: `/api/v1/trucks/${id}`, method: "DELETE" }),
      invalidatesTags: (result, error, id) => [
        { type: "Trucks", id },
        { type: "Trucks", id: "LIST" },
        { type: "TruckSummary", id: "LIST" },
        { type: "TruckSummary", id },
      ],
    }),

    // ! ========== Trucks Maintenance ==========
    getAllMaintenances: builder.query({
      query: ({ page = 1, limit = 10, repeatBy }) => {
        const params = new URLSearchParams();
        params.append("page", page.toString());
        params.append("limit", limit.toString());
        if (repeatBy) params.append("repeatBy", repeatBy);
        return `/api/v1/maintenances?${params.toString()}`;
      },
      providesTags: ["Maintenances"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getSingleMaintenances: builder.query({
      query: (id) => `/api/v1/maintenances/${id}`,
      providesTags: (result, error, id) => [{ type: "Maintenances", id }],
      keepUnusedDataFor: 60 * 60,
    }),

    searchMaintenancesWithType: builder.query({
      query: (type) => `/api/v1/maintenances?type=${type}`,
      providesTags: (result, error, type) => [{ type: "Maintenances", id: type }],
      keepUnusedDataFor: 60 * 60,
    }),

    filterMaintenancesWithType: builder.query({
      query: ({ repeatBy, page = 1, limit = 10 }) =>
        `/api/v1/maintenances?repeatBy=${repeatBy}&page=${page}&limit=${limit}`,
      providesTags: ["Maintenances"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getMaintenanceWithFilter: builder.query({
      query: ({ from, to }) => {
        const params = new URLSearchParams();
        if (from) params.append("from", from);
        if (to) params.append("to", to);
        return `/api/v1/maintenances?${params.toString()}`;
      },
      providesTags: (result, error, id) => [{ type: "Maintenances", id }],
      keepUnusedDataFor: 60 * 60,
    }),

    createMaintenance: builder.mutation({
      query: (body) => ({
        url: `/api/v1/maintenances`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Maintenances"],
    }),

    updateMaintenance: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/maintenances/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, id) => [{ type: "Maintenances", id }],
    }),

    deleteMaintenance: builder.mutation({
      query: (id) => ({
        url: `/api/v1/maintenances/${id}`,
        method: "Delete",
      }),
      invalidatesTags: (result, error, id) => [{ type: "Maintenances", id }],
    }),

    // ! ========== Notes ==========
    addNote: builder.mutation({
      query: ({ loadId, ...body }) => ({
        url: `/api/v1/comments/${loadId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Comments", "Loads"],
    }),

    getNotes: builder.query({
      query: (loadId) => `/api/v1/comments/${loadId}`,
      providesTags: (result, error, loadId) => [{ type: "Comments", id: loadId }],
    }),

    // ! ========== Users [adminDashboard] ==========
    getAllDispatchers: builder.query<
      {
        data: TDispatcher[];
        results?: number;
        paginationResult?: PaginationResult;
        stats?: any;
      },
      { page?: number; limit?: number; active?: boolean }
    >({
      query: ({ page = 1, limit = 10, active }) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (active !== undefined) params.set("active", String(active));
        return `/api/v1/adminDashboard?${params.toString()}`;
      },
      providesTags: ["Dispatchers"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),
    getActiveDispatchers: builder.query({
      query: ({ page = 1, limit = 100 }) =>
        `/api/v1/adminDashboard?position=Dispatcher&active=true&limit=${limit}&page=${page}`,
      providesTags: ["Dispatchers"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getUserById: builder.query({
      query: (jobId) => `/api/v1/adminDashboard?jobId=${jobId}`,
      providesTags: (result, error, jobId) => [{ type: "Dispatchers", id: jobId }],
    }),
    getUserByRole: builder.query<
      any,
      string | { role: string; active?: boolean }
    >({
      query: (arg) => {
        const { role, active } =
          typeof arg === "string" ? { role: arg } : arg;
        const params = new URLSearchParams({ role });
        if (active !== undefined) params.set("active", String(active));
        return `/api/v1/adminDashboard?${params.toString()}`;
      },
      providesTags: (_result, _error, arg) => [
        {
          type: "Dispatchers",
          id: typeof arg === "string" ? arg : arg.role,
        },
      ],
    }),

    getUserWithSearch: builder.query<
      {
        data: TDispatcher[];
        results?: number;
        paginationResult?: PaginationResult;
      },
      {
        from?: string;
        to?: string;
        page?: number;
        limit?: number;
        active?: boolean;
      }
    >({
      query: ({ from, to, page = 1, limit = 10, active }) => {
        const params = [`page=${page}`, `limit=${limit}`];
        if (from) params.push(`from=${from}`);
        if (to) params.push(`to=${to}`);
        if (active !== undefined) params.push(`active=${active}`);
        const queryString = params.join("&");
        return `/api/v1/adminDashboard?${queryString}`;
      },
      providesTags: ["Dispatchers"],
    }),

    getUsersWithDriverRoles: builder.query({
      query: () => `/api/v1/adminDashboard?fields=email&role=driver`,
      providesTags: ["Dispatchers"],
    }),

    getEmployeePositions: builder.query<{ data: string[] }, void>({
      query: () => `/api/v1/adminDashboard/positions`,
    }),

    createUser: builder.mutation({
      query: (body) => ({
        url: `/api/v1/adminDashboard`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Dispatchers"],
    }),

    updateUserRole: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/adminDashboard/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Dispatchers"],
    }),

    activateUser: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/adminDashboard/activate/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Dispatchers"],
    }),

    deactivateUser: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/api/v1/adminDashboard/deactivate/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Dispatchers"],
    }),

    // ! ========== Users [userDashboard] ==========
    getUserInfo: builder.query({
      query: () => `/api/v1/userDashboard/getMyData`,
      providesTags: ["Users"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    // ! ========== Investor trucks ==========
    getInvestors: builder.query<
      InvestorsResponse,
      { page?: number; limit?: number } | void
    >({
      query: (params) => {
        const query = new URLSearchParams();
        if (params?.page) query.set("page", String(params.page));
        if (params?.limit) query.set("limit", String(params.limit));
        return `/api/v1/investors${query.size ? `?${query.toString()}` : ""}`;
      },
      providesTags: ["Investors"],
    }),

    getAvailableInvestorTrucks: builder.query<InvestorTrucksResponse, void>({
      query: () => `/api/v1/investors/available-trucks`,
      providesTags: ["Investors"],
    }),

    getInvestorTrucks: builder.query<InvestorTrucksResponse, string>({
      query: (investorId) => `/api/v1/investors/${encodeURIComponent(investorId)}/trucks`,
      providesTags: (_result, _error, investorId) => [
        { type: "Investors", id: investorId },
      ],
    }),

    assignTruckToInvestor: builder.mutation<
      unknown,
      InvestorTruckAssignmentPayload
    >({
      query: (body) => ({
        url: `/api/v1/investors/assign`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { investorId }) => [
        "Investors",
        { type: "Investors", id: investorId },
      ],
    }),

    unassignTruckFromInvestor: builder.mutation<
      unknown,
      InvestorTruckAssignmentPayload
    >({
      query: (body) => ({
        url: `/api/v1/investors/unassign`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { investorId }) => [
        "Investors",
        { type: "Investors", id: investorId },
      ],
    }),

    updateUserInfo: builder.mutation({
      query: ({ ...body }) => ({
        url: `/api/v1/userDashboard/updateMyData`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Users"],
    }),

    // ! ========== Password ==========
    updateUserPassword: builder.mutation({
      query: (body) => ({
        url: `/api/v1/updatePassword/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Users"],
    }),

    // ! ========== Palette ==========
    getPalette: builder.query<TPaletteConfig[], void>({
      query: () => `/api/v1/ui-settings/palette`,
      providesTags: ["Palette"],
      transformResponse: (response: TGetPaletteResponse) => response.data,
    }),

    getSpecificPalette: builder.query({
      query: (_id) => `/api/v1/ui-settings/palette/${_id}`,
      providesTags: (result, error, _id) => [{ type: "Palette", id: _id }],
      transformResponse: (response: GetSinglePaletteResponse) => response.data,
    }),

    createPalette: builder.mutation<TPaletteConfig, TPaletteConfig>({
      query: (body) => ({
        url: "/api/v1/ui-settings/palette",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Palette"],
    }),

    updatePalette: builder.mutation<TPaletteConfig, TUpdatePaletteRequest>({
      query: ({ _id, body }) => ({
        url: `/api/v1/ui-settings/palette/${_id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Palette"],
    }),

    deletePalette: builder.mutation<{ message: string }, string>({
      query: (_id) => ({
        url: `/api/v1/ui-settings/palette/${_id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Palette"],
    }),

    // ! ========== Customers ==========
    getCustomerById: builder.query({
      query: ({ keyword, state, page, limit }) => ({
        url: `/api/v1/customers`,
        params: {
          ...(keyword && { keyword }),
          ...(state && { state }),
          ...(page && { page }),
          ...(limit && { limit }),
        },
      }),
    }),
    getCustomerWithFilter: builder.query({
      query: ({ from, to, page, limit }) => {
        const params = [`page=${page}`, `limit=${limit}`];
        if (from) params.push(`from=${from}`);
        if (to) params.push(`to=${to}`);
        const queryString = params.join("&");
        return `/api/v1/customers?${queryString}`;
      },
      providesTags: ["Customers"],
    }),

    getCustomersWithPagination: builder.query({
      query: ({ page = 1, limit = 10 }) =>
        `/api/v1/customers?page=${page}&limit=${limit}`,
      providesTags: ["Customers"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),
    getCustomersSearch: builder.query({
      query: ({ keyword, state, page, limit }) => ({
        url: `/api/v1/customers`,
        params: {
          page,
          limit,
          ...(keyword && { keyword }),
          ...(state && { state }),
        },
      }),
    }),
    createCustomer: builder.mutation<{ data: TCustomer }, Partial<TCustomer>>({
      query: (body) => ({
        url: `/api/v1/customers`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Customers"],
    }),

    updateCustomer: builder.mutation<
      { data: TCustomer },
      { id: string; body: Partial<TCustomer> }
    >({
      query: ({ id, body }) => ({
        url: `/api/v1/customers/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Customers"],
    }),

    deleteCustomer: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/api/v1/customers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Customers"],
    }),

    // ! ========== Notifications ==========
    getAllNotifications: builder.query({
      query: (args = { page: 1, limit: 10 }) => {
        const { page, limit } = args;
        return `/api/v1/notifications?page=${page}&limit=${limit}`;
      },
      providesTags: ["Notifications"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    markAllAsRead: builder.mutation({
      query: () => ({ url: `/api/v1/notifications/mark-all`, method: "PATCH" }),
      invalidatesTags: ["Notifications"],
    }),

    markSpecificAsRead: builder.mutation({
      query: (id) => ({
        url: `api/v1/notifications/mark/${id}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications"],
    }),

    // ! ========== Chat ==========
    getActiveUsers: builder.query({
      query: ({ page = 1, limit = 10 }) =>
        `/api/v1/adminDashboard?active=true&page=${page}&limit=${limit}`,
      providesTags: ["Dispatchers"],
      keepUnusedDataFor: 60 * 60 * 24,
    }),

    getUserConversations: builder.query<Conversation[], void>({
      query: () => `/api/v1/chat/conversations`,
      transformResponse: (response: ApiResponse<Conversation[]>) =>
        response.data || [],
      providesTags: ["Conversations"],
    }),

    createOrGetConversation: builder.mutation<Conversation, { userId: string }>({
      query: (body) => ({
        url: `/api/v1/chat/conversations/start`,
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiResponse<Conversation>) => response.data,
      invalidatesTags: ["Conversations"],
    }),

    addMessage: builder.mutation<Message, { conversationId: string; text: string }>({
      query: ({ conversationId, text }) => ({
        url: `/api/v1/chat/messages/${conversationId}`,
        method: "POST",
        body: { text },
      }),
      transformResponse: (response: ApiResponse<Message>) => response.data,
      invalidatesTags: (_res, _err, arg) => [
        { type: "Messages", id: arg.conversationId },
        "Conversations",
      ],
    }),

    getConversationMessages: builder.query<Message[], string>({
      query: (conversationId) => `/api/v1/chat/messages/${conversationId}`,
      transformResponse: (response: ApiResponse<Message[]>) => response.data || [],
      providesTags: (_res, _err, id) => [{ type: "Messages", id }],
    }),

    markMessagesSeen: builder.mutation<MarkSeenResponse, { conversationId: string }>({
      query: ({ conversationId }) => ({
        url: `/api/v1/chat/messages/seen/${conversationId}`,
        method: "PUT",
      }),
      transformResponse: (response: MarkSeenResponse) => response,
      invalidatesTags: (_res, _err, arg) => [
        { type: "Messages", id: arg.conversationId },
        "Conversations",
      ],
    }),
  }),
});

export const {
  // TODO: ----- Loads -----
  useGetLoadsQuery,
  useGetAllLoadsQuery,
  useGetLoadClaimsQuery,
  useGetLoadByIdQuery,
  useGetLoadByMongoIdQuery,
  useLazyGetLoadByMongoIdQuery,
  useLazyGetLoadByIdQuery,
  useCreateLoadsMutation,
  useUpdateLoadsMutation,
  useUpdateLoadsStatusMutation,
  useUpdateDetentionLayoverStatusMutation,
  useGetLoadsWithFilterQuery,

  // TODO: ----- Documents -----
  useUploadDocumentsMutation,

  // TODO: ----- Drivers -----
  useGetDriversQuery,
  useLazyGetDriversQuery,
  useGetUserDriverRoleQuery,
  useGetDriversWithPaginationQuery,
  useGetAllDriversQuery,
  useGetDriverWithFilterQuery,
  useGetDriverByIdQuery,
  useGetDriverByDriverIdQuery,
  useLazyGetDriverByIdQuery,
  useLazyGetDriverByDriverIdQuery,
  useGetDriverEmailsQuery,
  useGetSpecificDriverSummaryQuery,
  useLazyGetSpecificDriverSummaryQuery,
  useGetDriverSummaryWithFilterQuery,
  useLazyGetDriverSummaryWithFilterQuery,
  useGetAllTimeOffsQuery,
  useGetFilterTimeOffsQuery,
  useGetSpecificTimeOffsQuery,
  useLazyGetSpecificTimeOffsQuery,
  useUpdateTimeOffStatusMutation,
  useCreateDriverMutation,
  useUpdateDriverMutation,
  useDeleteDriverMutation,

  // TODO: ----- Trucks -----
  useGetTrucksQuery,
  useGetActiveDispatchersQuery,
  useGetTrucksWithPaginationQuery,
  useGetAllTrucksQuery,
  useGetAllTruckQuery,
  useGetAllTrucksUnUsedQuery,
  useGetTruckDispatchersQuery,
  useGetMyTruckAssignmentsQuery,
  useGetTruckDispatcherByIdQuery,
  useLazyGetTruckAssignmentsByDispatcherIdQuery,
  useCreateTruckDispatcherMutation,
  useUpdateTruckDispatcherMutation,
  useUpdateTruckDispatcherAssignmentMutation,
  useUpdateMyTruckAssignmentMutation,
  useUpdateMyTruckAssignmentAdminMutation,
  useLazyGetTruckPreviewQuery,
  useGetTruckSummaryQuery,
  useGetTruckGraphSummaryQuery,
  useGetTruckWithSearchQuery,
  useGetSpecificTruckSummaryQuery,
  useLazyGetSpecificTruckSummaryQuery,
  useGetTruckBytruckNumberQuery,
  useLazyGetTruckBytruckNumberQuery,
  useGetTruckSummaryWithFilterQuery,
  useGetAllTruckSummaryWithFilterQuery,
  useGetTruckByIdQuery,
  useGetTruckByTruckIdQuery,
  useLazyGetTruckByIdQuery,
  useLazyGetTruckByTruckIdQuery,
  useCreateTruckMutation,
  useUpdateTruckMutation,
  useDeleteTruckMutation,

  // TODO: ----- Trucks Maintenance -----
  useGetAllMaintenancesQuery,
  useGetSingleMaintenancesQuery,
  useSearchMaintenancesWithTypeQuery,
  useLazySearchMaintenancesWithTypeQuery,
  useFilterMaintenancesWithTypeQuery,
  useLazyFilterMaintenancesWithTypeQuery,
  useGetMaintenanceWithFilterQuery,
  useCreateMaintenanceMutation,
  useUpdateMaintenanceMutation,
  useDeleteMaintenanceMutation,

  // TODO: ----- Notes -----
  useAddNoteMutation,
  useGetNotesQuery,

  // TODO: ----- Users -----
  useGetAllDispatchersQuery,
  useGetUserByIdQuery,
  useLazyGetUserByIdQuery,
  useGetUserWithSearchQuery,
  useGetUsersWithDriverRolesQuery,
  useGetEmployeePositionsQuery,
  useCreateUserMutation,
  useUpdateUserRoleMutation,
  useActivateUserMutation,
  useDeactivateUserMutation,
  useGetUserInfoQuery,
  useUpdateUserInfoMutation,

  // TODO: ----- Password -----
  useUpdateUserPasswordMutation,

  // TODO: ----- Palette -----
  useGetPaletteQuery,
  useGetSpecificPaletteQuery,
  useCreatePaletteMutation,
  useUpdatePaletteMutation,
  useDeletePaletteMutation,

  // TODO: ----- Customer -----
  useGetCustomerByIdQuery,
  useLazyGetCustomerByIdQuery,
  useGetCustomerWithFilterQuery,
  useGetCustomersWithPaginationQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
  useGetCustomersSearchQuery,

  // TODO: ----- Notification -----
  useGetAllNotificationsQuery,
  useMarkAllAsReadMutation,
  useMarkSpecificAsReadMutation,

  // TODO: ----- Chat -----
  useGetActiveUsersQuery,
  useGetUserConversationsQuery,
  useCreateOrGetConversationMutation,
  useAddMessageMutation,
  useGetConversationMessagesQuery,
  useMarkMessagesSeenMutation,

  // TODO: ----- Service Centers -----
  useGetServiceCentersQuery,
  useCreateServiceCenterMutation,
  useUpdateServiceCenterMutation,
  useDeleteServiceCenterMutation,

  // TODO: ----- Companies -----
  useGetCompaniesQuery,
  useCreateCompanyMutation,
  useDeleteCompanyMutation,
  useUpdateCompanyMutation,
  useUpdateactivationcompanyMutation,
  useUpdatedeactivationcompanyMutation,
  // useUpdateActivationCompanyMutation,
  // useUpdateDeactivationCompanyMutation,
  // TODO: ----- settings  -----
  useGetUserByRoleQuery,
  useGetInvestorsQuery,
  useGetAvailableInvestorTrucksQuery,
  useGetInvestorTrucksQuery,
  useAssignTruckToInvestorMutation,
  useUnassignTruckFromInvestorMutation,
  useGetSettingsQuery,
  useCreateSettingMutation,
  useUpdateSettingMutation,
  // login
  useLogInMutation,
  useSendResetCodeMutation,
  useResendResetCodeMutation,
  useVerifyResetCodeMutation,
  useResetPasswordMutation,
  // driver applicants
  useGetDriverApplicantsQuery,
  useUpdateDriverApplicantMutation,
  useGetDriverApplicantsWithFilterQuery,
  useLazyGetDriverApplicantByIdQuery,
  useGetDriverApplicantByIdQuery,
  useGetApplicantFileTicketMutation,
  // company recruitment
  useGetCompanyRecruitmentQuery,
  useUpdateCompanyRecruitmentMutation,
  // TODO: ----- Owner Operators -----
  useGetOwnerOperatorsQuery,
  useCreateOwnerOperatorMutation,
  useUpdateOwnerOperatorMutation,
  useUpdateOwnerOperatorStatusMutation,
  useDeleteOwnerOperatorMutation,
  // repairs
  useGetRepairsQuery,
  useCreateRepairMutation,
  useUpdateRepairMutation,
  useGetRepairByIdQuery,
  // verify email
  useVerifyEmailMutation,
  useResendVerificationCodeMutation
} = apiSlice;