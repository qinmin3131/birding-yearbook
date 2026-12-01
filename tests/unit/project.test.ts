import {expect,test} from 'vitest';
import Ajv from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import schema from '../../docs/PROJECT_SCHEMA.json';
import {projectManifest} from '../../src/core/storage/project';
import {compose} from '../../src/core/renderer/report';
test('project manifest conforms to frozen schema',()=>{const ajv=new Ajv({strict:false});addFormats(ajv);const validate=ajv.compile(schema);const data={schemaVersion:1 as const,year:2026};const project=projectManifest(JSON.stringify(data),compose(data),1,[],'project-test','2026-12-01T00:00:00.000Z');expect(validate(project),JSON.stringify(validate.errors)).toBe(true);});

import {validatePages} from '../../src/core/storage/validateDraft';
test('draft validation rejects malformed charts and geometry',()=>{expect(()=>validatePages([{templateId:'monthly-footprint',content:{chart:'unsafe'}}])).toThrow();const page=compose({schemaVersion:1,year:2026})[0];expect(()=>validatePages([{...page,edits:{title:{rect:{x:0,y:0,width:-1,height:1}}}}])).toThrow();});

import templateSchema from '../../docs/TEMPLATE_SCHEMA.json';
import catalog from '../../docs/TEMPLATE_CATALOG.json';
test('expanded catalog conforms to template contract',()=>{const ajv=new Ajv({strict:false});const validate=ajv.compile(templateSchema);expect(validate(catalog),JSON.stringify(validate.errors)).toBe(true);expect(new Set(catalog.templates.map(t=>t.id)).size).toBe(catalog.templates.length);});
