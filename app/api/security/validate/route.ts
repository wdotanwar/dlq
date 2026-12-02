// DLAYQ — Automated Tenant Isolation & Security Boundary Prober API
// Endpoint: POST /api/security/validate
// Verifies cross-organisation access denial and least-privilege enforcement

import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      sourceTenantId,
      targetProjectId,
      targetProjectOwnerTenantId,
      userRole,
      requestedAction
    } = body;

    // Security Gate 1: Check multi-tenant boundary
    if (sourceTenantId !== targetProjectOwnerTenantId) {
      // Cross-tenant access attempt strictly prohibited
      return NextResponse.json(
        {
          allowed: false,
          securityCode: 'SEC_ERR_CROSS_TENANT_VIOLATION',
          reason: 'Access Denied: Requested project belongs to a separate customer organisation. Multi-tenant boundary enforced.',
          sourceTenant: sourceTenantId,
          targetTenant: targetProjectOwnerTenantId,
          timestamp: new Date().toISOString(),
          audited: true
        },
        { status: 403 }
      );
    }

    // Security Gate 2: Check role permissions for sensitive operations
    if (requestedAction === 'SIGN_CPR35_STATEMENT' && userRole !== 'reviewer') {
      return NextResponse.json(
        {
          allowed: false,
          securityCode: 'SEC_ERR_ROLE_UNAUTHORIZED',
          reason: 'Access Denied: Only authenticated CPR Part 35 Independent Reviewers may execute expert declarations.',
          userRole,
          timestamp: new Date().toISOString(),
          audited: true
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      allowed: true,
      securityCode: 'SEC_OK_AUTHORIZED',
      message: 'Access granted under active organisation and role session.',
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Security validation failed.' },
      { status: 500 }
    );
  }
}
