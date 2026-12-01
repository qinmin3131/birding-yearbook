import {expect,test} from 'vitest';
import Ajv from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import schema from '../../docs/PROJECT_SCHEMA.json';
import {projectManifest} from '../../src/core/storage/project';
import {compose} from '../../src/core/renderer/report';
test('project manifest conforms to frozen schema',()=>{const ajv=new Ajv({strict:false});addFormats(ajv);const validate=ajv.compile(schema);const data={schemaVersion:1 as const,year:2026};const project=projectManifest(JSON.stringify(data),compose(data),1,[],'project-test','2026-12-01T00:00:00.000Z');expect(validate(project),JSON.stringify(validate.errors)).toBe(true);});
