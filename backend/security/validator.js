/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PERMISSION SYSTEM VALIDATOR
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * CRITICAL SECURITY FILE
 * 
 * This module validates the permission system at startup to ensure:
 * 1. All permissions used in code exist in the canonical registry
 * 2. No permission exists without at least one consumer
 * 3. All role mappings reference valid permissions
 * 4. All API/UI mappings are valid
 * 
 * Run this at application startup. Failure = DO NOT START.
 * 
 * Last Updated: 2025-12-24
 * Security Level: CRITICAL
 */

import { PERMISSIONS, PERMISSION_CODES, PERMISSION_SUMMARY, getPermission } from './permissions.js';
import { ROLES, ROLE_LIST, ROLE_PERMISSIONS, ROLE_PERMISSION_SUMMARY } from './roles.js';
import { API_ENDPOINT_PERMISSIONS, UI_COMPONENT_PERMISSIONS, MAPPING_SUMMARY } from './mappings.js';

// ═══════════════════════════════════════════════════════════════════════════════
// VALIDATION RESULT TYPE
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * @typedef {Object} ValidationResult
 * @property {boolean} valid
 * @property {string[]} errors
 * @property {string[]} warnings
 * @property {Object} summary
 */

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN VALIDATION FUNCTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run complete permission system validation
 * @returns {ValidationResult}
 */
export function validatePermissionSystem() {
  const errors = [];
  const warnings = [];
  
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('       PERMISSION SYSTEM VALIDATION');
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  // 1. Validate permission registry
  console.log('1. Validating Permission Registry...');
  validatePermissionRegistry(errors, warnings);
  
  // 2. Validate role-permission mappings
  console.log('2. Validating Role-Permission Mappings...');
  validateRoleMappings(errors, warnings);
  
  // 3. Validate API endpoint mappings
  console.log('3. Validating API Endpoint Mappings...');
  validateApiMappings(errors, warnings);
  
  // 4. Validate UI component mappings
  console.log('4. Validating UI Component Mappings...');
  validateUiMappings(errors, warnings);
  
  // 5. Check for orphan permissions
  console.log('5. Checking for Orphan Permissions...');
  checkOrphanPermissions(errors, warnings);
  
  // 6. Validate permission format
  console.log('6. Validating Permission Format...');
  validatePermissionFormat(errors, warnings);
  
  // Summary
  const valid = errors.length === 0;
  const summary = {
    totalPermissions: PERMISSION_CODES.length,
    totalRoles: ROLE_LIST.length,
    totalApiEndpoints: Object.keys(API_ENDPOINT_PERMISSIONS).length,
    totalUiComponents: Object.keys(UI_COMPONENT_PERMISSIONS).length,
    permissionsByRisk: PERMISSION_SUMMARY.byRiskLevel,
    permissionsByRole: ROLE_PERMISSION_SUMMARY
  };
  
  // Print results
  console.log('\n───────────────────────────────────────────────────────────────');
  console.log('VALIDATION RESULTS');
  console.log('───────────────────────────────────────────────────────────────');
  
  if (errors.length > 0) {
    console.error(`\n❌ ERRORS (${errors.length}):`);
    errors.forEach((e, i) => console.error(`   ${i + 1}. ${e}`));
  }
  
  if (warnings.length > 0) {
    console.warn(`\n⚠️  WARNINGS (${warnings.length}):`);
    warnings.forEach((w, i) => console.warn(`   ${i + 1}. ${w}`));
  }
  
  console.log('\n📊 SUMMARY:');
  console.log(`   Total Permissions: ${summary.totalPermissions}`);
  console.log(`   Total Roles: ${summary.totalRoles}`);
  console.log(`   API Endpoints: ${summary.totalApiEndpoints}`);
  console.log(`   UI Components: ${summary.totalUiComponents}`);
  console.log(`   Risk Levels: Critical(${summary.permissionsByRisk.critical}), High(${summary.permissionsByRisk.high}), Medium(${summary.permissionsByRisk.medium}), Low(${summary.permissionsByRisk.low})`);
  
  console.log('\n───────────────────────────────────────────────────────────────');
  if (valid) {
    console.log('✅ VALIDATION PASSED - Permission system is consistent');
  } else {
    console.error('❌ VALIDATION FAILED - DO NOT START APPLICATION');
  }
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  return { valid, errors, warnings, summary };
}

// ═══════════════════════════════════════════════════════════════════════════════
// INDIVIDUAL VALIDATORS
// ═══════════════════════════════════════════════════════════════════════════════

function validatePermissionRegistry(errors, warnings) {
  // Check that all permissions have required fields
  for (const code of PERMISSION_CODES) {
    const perm = PERMISSIONS[code];
    
    if (!perm.code) errors.push(`Permission '${code}' missing 'code' field`);
    if (!perm.description) errors.push(`Permission '${code}' missing 'description' field`);
    if (!perm.domain) errors.push(`Permission '${code}' missing 'domain' field`);
    if (!perm.resource) errors.push(`Permission '${code}' missing 'resource' field`);
    if (!perm.action) errors.push(`Permission '${code}' missing 'action' field`);
    if (!perm.riskLevel) errors.push(`Permission '${code}' missing 'riskLevel' field`);
    if (!Array.isArray(perm.apiEndpoints)) errors.push(`Permission '${code}' missing 'apiEndpoints' array`);
    if (!Array.isArray(perm.uiComponents)) errors.push(`Permission '${code}' missing 'uiComponents' array`);
    
    // Validate risk level
    if (perm.riskLevel && !['low', 'medium', 'high', 'critical'].includes(perm.riskLevel)) {
      errors.push(`Permission '${code}' has invalid riskLevel: '${perm.riskLevel}'`);
    }
    
    // Check code matches key
    if (perm.code !== code) {
      errors.push(`Permission key '${code}' doesn't match code field '${perm.code}'`);
    }
  }
  
  console.log(`   ✓ Checked ${PERMISSION_CODES.length} permissions`);
}

function validateRoleMappings(errors, warnings) {
  for (const role of ROLE_LIST) {
    const permissions = ROLE_PERMISSIONS[role] || [];
    
    for (const perm of permissions) {
      if (!PERMISSION_CODES.includes(perm)) {
        errors.push(`Role '${role}' references invalid permission: '${perm}'`);
      }
    }
    
    // Check for duplicate permissions
    const uniquePerms = new Set(permissions);
    if (uniquePerms.size !== permissions.length) {
      warnings.push(`Role '${role}' has duplicate permissions`);
    }
  }
  
  // Ensure admin has admin.system.all
  if (!ROLE_PERMISSIONS[ROLES.ADMIN]?.includes('admin.system.all')) {
    errors.push("Admin role must include 'admin.system.all' permission");
  }
  
  console.log(`   ✓ Checked ${ROLE_LIST.length} roles`);
}

function validateApiMappings(errors, warnings) {
  for (const [endpoint, config] of Object.entries(API_ENDPOINT_PERMISSIONS)) {
    // Validate permission references
    for (const perm of config.permissions) {
      if (!PERMISSION_CODES.includes(perm)) {
        errors.push(`API endpoint '${endpoint}' references invalid permission: '${perm}'`);
      }
    }
    
    // Check for description
    if (!config.description) {
      warnings.push(`API endpoint '${endpoint}' missing description`);
    }
    
    // Validate endpoint format
    const parts = endpoint.split(' ');
    if (parts.length !== 2) {
      errors.push(`API endpoint '${endpoint}' has invalid format (expected 'METHOD /path')`);
    } else {
      const [method] = parts;
      if (!['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
        errors.push(`API endpoint '${endpoint}' has invalid HTTP method: '${method}'`);
      }
    }
  }
  
  console.log(`   ✓ Checked ${Object.keys(API_ENDPOINT_PERMISSIONS).length} endpoints`);
}

function validateUiMappings(errors, warnings) {
  for (const [component, config] of Object.entries(UI_COMPONENT_PERMISSIONS)) {
    // Validate permission references
    for (const perm of config.permissions) {
      if (!PERMISSION_CODES.includes(perm)) {
        errors.push(`UI component '${component}' references invalid permission: '${perm}'`);
      }
    }
    
    // Validate role references
    for (const role of config.visibleToRoles) {
      if (!ROLE_LIST.includes(role)) {
        errors.push(`UI component '${component}' references invalid role: '${role}'`);
      }
    }
    
    // Check for description
    if (!config.description) {
      warnings.push(`UI component '${component}' missing description`);
    }
  }
  
  console.log(`   ✓ Checked ${Object.keys(UI_COMPONENT_PERMISSIONS).length} components`);
}

function checkOrphanPermissions(errors, warnings) {
  const usedPermissions = new Set();
  
  // Collect permissions used in roles
  for (const permissions of Object.values(ROLE_PERMISSIONS)) {
    permissions.forEach(p => usedPermissions.add(p));
  }
  
  // Collect permissions used in API mappings
  for (const config of Object.values(API_ENDPOINT_PERMISSIONS)) {
    config.permissions.forEach(p => usedPermissions.add(p));
  }
  
  // Collect permissions used in UI mappings
  for (const config of Object.values(UI_COMPONENT_PERMISSIONS)) {
    config.permissions.forEach(p => usedPermissions.add(p));
  }
  
  // Find orphans
  const orphans = PERMISSION_CODES.filter(code => !usedPermissions.has(code));
  
  if (orphans.length > 0) {
    warnings.push(`Orphan permissions found (not used anywhere): ${orphans.join(', ')}`);
  }
  
  console.log(`   ✓ Found ${usedPermissions.size} used permissions, ${orphans.length} orphans`);
}

function validatePermissionFormat(errors, warnings) {
  const formatRegex = /^[a-z]+\.[a-z_]+\.[a-z_]+$/;
  
  for (const code of PERMISSION_CODES) {
    if (!formatRegex.test(code)) {
      errors.push(`Permission '${code}' doesn't match format 'domain.resource.action'`);
    }
    
    // Validate code parts match metadata
    const parts = code.split('.');
    if (parts.length === 3) {
      const [domain, resource, action] = parts;
      const perm = PERMISSIONS[code];
      
      if (perm.domain !== domain) {
        errors.push(`Permission '${code}' domain mismatch: code says '${domain}', metadata says '${perm.domain}'`);
      }
      if (perm.resource !== resource) {
        errors.push(`Permission '${code}' resource mismatch: code says '${resource}', metadata says '${perm.resource}'`);
      }
      if (perm.action !== action) {
        errors.push(`Permission '${code}' action mismatch: code says '${action}', metadata says '${perm.action}'`);
      }
    }
  }
  
  console.log(`   ✓ Validated format for ${PERMISSION_CODES.length} permissions`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// STARTUP VALIDATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Run validation and throw if failed (for use at startup)
 */
export function validateOnStartup() {
  const result = validatePermissionSystem();
  
  if (!result.valid) {
    throw new Error(
      `CRITICAL SECURITY ERROR: Permission system validation failed.\n` +
      `Errors:\n${result.errors.map(e => `  - ${e}`).join('\n')}\n\n` +
      `Application startup aborted for security reasons.`
    );
  }
  
  return result;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GENERATE DOCUMENTATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Generate markdown documentation for the permission system
 */
export function generateDocumentation() {
  let doc = `# Permission System Documentation\n\n`;
  doc += `Generated: ${new Date().toISOString()}\n\n`;
  
  // Summary
  doc += `## Summary\n\n`;
  doc += `| Metric | Count |\n|--------|-------|\n`;
  doc += `| Total Permissions | ${PERMISSION_CODES.length} |\n`;
  doc += `| Total Roles | ${ROLE_LIST.length} |\n`;
  doc += `| API Endpoints | ${Object.keys(API_ENDPOINT_PERMISSIONS).length} |\n`;
  doc += `| UI Components | ${Object.keys(UI_COMPONENT_PERMISSIONS).length} |\n\n`;
  
  // Permissions by Domain
  doc += `## Permissions by Domain\n\n`;
  const domains = [...new Set(PERMISSION_CODES.map(c => c.split('.')[0]))];
  
  for (const domain of domains) {
    const domainPerms = PERMISSION_CODES.filter(c => c.startsWith(domain + '.'));
    doc += `### ${domain.charAt(0).toUpperCase() + domain.slice(1)} Domain\n\n`;
    doc += `| Permission | Description | Risk Level |\n|------------|-------------|------------|\n`;
    for (const code of domainPerms) {
      const perm = PERMISSIONS[code];
      doc += `| \`${code}\` | ${perm.description} | ${perm.riskLevel} |\n`;
    }
    doc += `\n`;
  }
  
  // Role Permissions
  doc += `## Role Permissions\n\n`;
  for (const role of ROLE_LIST) {
    const perms = ROLE_PERMISSIONS[role] || [];
    doc += `### ${role.charAt(0).toUpperCase() + role.slice(1)}\n\n`;
    doc += `Total: ${perms.length} permissions\n\n`;
    doc += `| Permission |\n|------------|\n`;
    perms.forEach(p => doc += `| \`${p}\` |\n`);
    doc += `\n`;
  }
  
  return doc;
}

export default {
  validatePermissionSystem,
  validateOnStartup,
  generateDocumentation
};
