import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { defaultOrgChartData, type OrgChartData } from "#lib/data/orgChart";
import { loadServerOrgChart, saveServerOrgChart } from "#lib/server/dataStore";
import { hasTopologySession } from "#lib/server/topology-auth";
import { AppError, jsonErrorResponse } from "#lib/server/error";

export const GET: RequestHandler = async (event) => {
  try {
    const data = loadServerOrgChart();
    return json(data);
  } catch (err) {
    return jsonErrorResponse(err, {
      event,
      status: 500,
      code: "ORG_CHART_LOAD_FAILED",
      message: "Failed to load organization chart.",
      context: "GET /api/org-chart",
    });
  }
};

export const POST: RequestHandler = async (event) => {
  if (!hasTopologySession(event)) {
    return jsonErrorResponse(
      new AppError("Admin authentication required.", {
        status: 401,
        code: "ORG_CHART_AUTH_REQUIRED",
      }),
      { event },
    );
  }
  const { request } = event;
  try {
    let body: {
      action?: string;
      chart?: OrgChartData["chart"];
      retiredMembers?: OrgChartData["retiredMembers"];
    };
    try {
      body = (await request.json()) as typeof body;
    } catch (err) {
      throw new AppError("Malformed JSON request body.", {
        status: 400,
        code: "INVALID_JSON",
        cause: err,
      });
    }

    if (body.action === "save_org_chart") {
      if (body.chart && Array.isArray(body.retiredMembers)) {
        const updatedData: OrgChartData = {
          chart: body.chart,
          retiredMembers: body.retiredMembers,
          lastUpdated: new Date().toISOString(),
        };
        saveServerOrgChart(updatedData);
        return json({
          success: true,
          message:
            "บันทึกข้อมูลผังการบริหารลงบนเซิร์ฟเวอร์ (Server JSON Storage) สำเร็จ!",
          data: updatedData,
        });
      }
      return jsonErrorResponse(
        new AppError("ข้อมูลไม่สมบูรณ์: จำเป็นต้องมี chart และ retiredMembers", {
          status: 400,
          code: "INVALID_ORG_CHART_PAYLOAD",
        }),
        { event },
      );
    }

    if (body.action === "reset_org_chart") {
      saveServerOrgChart(defaultOrgChartData);
      return json({
        success: true,
        message:
          "รีเซ็ตผังการบริหารกลับเป็นค่าเริ่มต้นบนเซิร์ฟเวอร์เรียบร้อยแล้ว",
        data: defaultOrgChartData,
      });
    }

    return jsonErrorResponse(
      new AppError("Invalid action specified.", {
        status: 400,
        code: "INVALID_ACTION",
      }),
      { event },
    );
  } catch (err) {
    return jsonErrorResponse(err, {
      event,
      status: 500,
      code: "ORG_CHART_SAVE_FAILED",
      message: "Failed to process organization chart request.",
      context: "POST /api/org-chart",
    });
  }
};
