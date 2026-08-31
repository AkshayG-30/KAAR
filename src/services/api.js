const BASE = '/warranty';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  const data = await res.json();
  return data;
}

// ─── Warranty Claims ─────────────────────────────────────────────────────────

export async function getClaims(params = {}) {
  const qs = new URLSearchParams({
    $orderby: 'riskScore desc',
    $expand: 'exceptions,actions',
    ...params
  });
  const data = await request(`/WarrantyClaims?${qs}`);
  return data.value || [];
}

export async function getClaimById(id) {
  const data = await request(
    `/WarrantyClaims(${id})?$expand=exceptions($orderby=performedAt desc),actions`
  );
  return data;
}

// ─── KPIs ─────────────────────────────────────────────────────────────────────

export async function getKPIs() {
  const data = await request('/GetKPIs()');
  return data.value ?? data;
}

// ─── Actions ─────────────────────────────────────────────────────────────────

export async function assignOwner(claimId, owner, comment) {
  const data = await request('/AssignOwner', {
    method: 'POST',
    body: JSON.stringify({ claimId, owner, comment })
  });
  return data.value ?? data;
}

export async function addComment(claimId, comment) {
  const data = await request('/AddComment', {
    method: 'POST',
    body: JSON.stringify({ claimId, comment })
  });
  return data.value ?? data;
}

export async function updateStatus(claimId, newStatus, comment) {
  const data = await request('/UpdateStatus', {
    method: 'POST',
    body: JSON.stringify({ claimId, newStatus, comment })
  });
  return data.value ?? data;
}
