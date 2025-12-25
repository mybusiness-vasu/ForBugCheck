/**
 * PERMISSION VALIDATOR
 * ====================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: 2025-12-25T14:26:45.485Z
 */

import { PERMISSIONS, PERMISSION_CODES, getPermissionsByRisk } from './permissions.js';
import { ROLE_PERMISSIONS, validateRolePermissions, getAllRoles } from './roles.js';
import { API_ENDPOINT_PERMISSIONS, UI_COMPONENT_PERMISSIONS } from './mappings.js';

// =============================================================================
// EXPECTED COUNTS (from build)
// =============================================================================

const EXPECTED = {
  permissions: 55,
  roles: 2
};

// =============================================================================
// VALIDATION FUNCTIONS
// =============================================================================

/**
 * Validate the entire permission system at startup
 */
export function validatePermissionSystem() {
  console.log('\n🔐 PERMISSION SYSTEM VALIDATION');
  console.log('═'.repeat(50));
  
  const errors = [];
  
  // Check permission count
  const permCount = Object.keys(PERMISSIONS).length;
  if (permCount !== EXPECTED.permissions) {
    errors.push(`Permission count mismatch: expected ${EXPECTED.permissions}, got ${permCount}`);
  }
  console.log(`✓ Checked ${permCount} permissions`);
  
  // Check role count
  const roleCount = Object.keys(ROLE_PERMISSIONS).length;
  if (roleCount !== EXPECTED.roles) {
    errors.push(`Role count mismatch: expected ${EXPECTED.roles}, got ${roleCount}`);
  }
  console.log(`✓ Checked ${roleCount} roles`);
  
  // Validate role permissions
  const roleErrors = validateRolePermissions();
  if (roleErrors.length > 0) {
    errors.push(...roleErrors);
  }
  
  // Check API endpoint mappings
  const endpointCount = Object.keys(API_ENDPOINT_PERMISSIONS).length;
  console.log(`✓ Checked ${endpointCount} endpoints`);
  
  // Check UI component mappings
  const componentCount = Object.keys(UI_COMPONENT_PERMISSIONS).length;
  console.log(`✓ Checked ${componentCount} components`);
  
  // Check for orphan permissions (defined but not in any role)
  const usedPerms = new Set();
  for (const perms of Object.values(ROLE_PERMISSIONS)) {
    perms.forEach(p => usedPerms.add(p));
  }
  const orphans = PERMISSION_CODES.filter(p => !usedPerms.has(p));
  console.log(`✓ Found ${usedPerms.size} used permissions, ${orphans.length} orphans`);
  
  // Validate permission format
  const formatRegex = /^[a-z]+\.[a-z_]+\.[a-z_]+$/;
  let formatValid = 0;
  for (const code of PERMISSION_CODES) {
    if (formatRegex.test(code)) {
      formatValid++;
    } else {
      errors.push(`Invalid permission format: ${code}`);
    }
  }
  console.log(`✓ Validated format for ${formatValid} permissions`);
  
  // Summary
  console.log('─'.repeat(50));
  console.log(`Total Permissions: ${permCount}, Total Roles: ${roleCount}`);
  
  const critical = getPermissionsByRisk('critical').length;
  const high = getPermissionsByRisk('high').length;
  const medium = getPermissionsByRisk('medium').length;
  const low = getPermissionsByRisk('low').length;
  console.log(`Risk Levels: Critical(${critical}), High(${high}), Medium(${medium}), Low(${low})`);
  
  if (errors.length > 0) {
    console.error('\n❌ VALIDATION FAILED:');
    errors.forEach(e => console.error(`   - ${e}`));
    return { valid: false, errors };
  }
  
  console.log('✅ VALIDATION PASSED - Permission system is consistent\n');
  return { valid: true, errors: [] };
}

/**
 * Get validation summary
 */
export function getValidationSummary() {
  return {
    permissions: Object.keys(PERMISSIONS).length,
    roles: Object.keys(ROLE_PERMISSIONS).length,
    endpoints: Object.keys(API_ENDPOINT_PERMISSIONS).length,
    components: Object.keys(UI_COMPONENT_PERMISSIONS).length,
    riskLevels: {
      critical: getPermissionsByRisk('critical').length,
      high: getPermissionsByRisk('high').length,
      medium: getPermissionsByRisk('medium').length,
      low: getPermissionsByRisk('low').length
    }
  };
}

export default {
  validatePermissionSystem,
  getValidationSummary
};
