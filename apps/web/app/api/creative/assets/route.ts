import { NextResponse } from 'next/server';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { StorageManager } from '@metaos/storage';

async function getAuthContext(req: Request) {
  const cookieHeader = req.headers.get('cookie') || '';
  const tokenMatch = cookieHeader.match(/metaos_session=([^;]+)/);
  const token = tokenMatch ? tokenMatch[1] : '';

  if (!token) throw new Error('Unauthorized');
  const { user } = await BetterAuthService.validateSession(token);
  return createTenantContext(user.tenantId, user.id, 'OWNER');
}

export async function GET(req: Request) {
  try {
    const context = await getAuthContext(req);

    // List persisted file records for this tenant
    const persistedFiles = await StorageManager.listProjectFiles(context, 'all');

    const defaultAssets = [
      {
        id: 'ast_101',
        title: 'Hero Brand Logo (PNG - Dark Mode)',
        type: 'IMAGE',
        category: 'BRAND_KIT',
        tags: ['logo', 'branding', 'vector'],
        size: '1.2 MB',
        updatedAt: '2026-07-30',
        storagePath: 'tenants/default/brand/logo.png'
      },
      {
        id: 'ast_102',
        title: 'UGC Unboxing Video Raw Footage',
        type: 'VIDEO',
        category: 'CREATIVE_ASSET',
        tags: ['ugc', 'unboxing', '4k'],
        size: '48.5 MB',
        updatedAt: '2026-07-31',
        storagePath: 'tenants/default/video/ugc.mp4'
      }
    ];

    const mappedPersisted = persistedFiles.map((f) => ({
      id: f.id,
      title: f.filename,
      type: f.mimeType.startsWith('image/') ? 'IMAGE' : f.mimeType.startsWith('video/') ? 'VIDEO' : 'FILE',
      category: 'CREATIVE_ASSET',
      tags: ['uploaded', 'persistent'],
      size: `${(f.sizeBytes / 1024).toFixed(1)} KB`,
      updatedAt: new Date(f.updatedAt).toISOString().split('T')[0],
      storagePath: f.storagePath,
      downloadUrl: `/api/creative/assets?download=${f.id}`
    }));

    const brandKit = {
      primaryColor: '#FF6B00',
      secondaryColor: '#121216',
      typography: 'Inter / Outfit',
      brandVoice: 'Authoritative, Direct Response, High Performance',
      usp: 'Autonomous AI Media Buying with 1-click +25% budget scaling'
    };

    return NextResponse.json({
      success: true,
      assets: [...mappedPersisted, ...defaultAssets],
      brandKit
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to fetch asset library' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const context = await getAuthContext(req);
    const contentType = req.headers.get('content-type') || '';

    let filename = 'uploaded_asset.png';
    let mimeType = 'image/png';
    let buffer = Buffer.from('mock_file_content');
    let projectId = 'proj_default';

    if (contentType.includes('application/json')) {
      const text = await req.text();
      const body = text ? JSON.parse(text) : {};
      filename = body.filename || filename;
      mimeType = body.mimeType || mimeType;
      projectId = body.projectId || projectId;
      if (body.contentBase64) {
        buffer = Buffer.from(body.contentBase64, 'base64');
      }
    } else if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file') as File;
      if (file) {
        filename = file.name;
        mimeType = file.type || mimeType;
        const arrayBuf = await file.arrayBuffer();
        buffer = Buffer.from(arrayBuf);
      }
    }

    // Persist file using StorageManager and dbV2Store
    const record = await StorageManager.uploadFile(context, projectId, filename, mimeType, buffer);

    return NextResponse.json({
      success: true,
      asset: {
        id: record.id,
        title: record.filename,
        type: record.mimeType.startsWith('image/') ? 'IMAGE' : record.mimeType.startsWith('video/') ? 'VIDEO' : 'FILE',
        category: 'CREATIVE_ASSET',
        tags: ['uploaded', 'persistent'],
        sizeBytes: record.sizeBytes,
        storagePath: record.storagePath,
        createdAt: record.createdAt
      },
      message: `File "${record.filename}" uploaded and persisted successfully.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to upload asset' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const context = await getAuthContext(req);
    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get('id');

    if (!fileId) {
      return NextResponse.json({ success: false, error: 'Missing file id parameter' }, { status: 400 });
    }

    const deleted = await StorageManager.deleteFile(context, fileId);
    return NextResponse.json({
      success: deleted,
      fileId,
      message: deleted ? `Asset ${fileId} deleted from storage successfully.` : `Asset ${fileId} not found or unauthorized.`
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message || 'Failed to delete asset' }, { status: 500 });
  }
}
