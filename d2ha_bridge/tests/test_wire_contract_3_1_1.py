"""AST contracts for unchanged protocol encoders, MQTT IDs and alarm handling."""
import ast
import hashlib
import json
from pathlib import Path
import unittest


class WireContractTests(unittest.TestCase):
    def test_existing_wire_command_identity_and_alarm_methods_remain_unchanged(self):
        import dovit_bridge.bridge as bridge
        contracts = json.loads((Path(__file__).resolve().parents[2] / 'scripts/wire_contract_3_1_1.json').read_bytes())
        tree = ast.parse(Path(bridge.__file__).read_text(encoding='utf-8-sig'))
        methods = {node.name:node for node in ast.walk(tree) if isinstance(node,(ast.FunctionDef,ast.AsyncFunctionDef))}
        for name, expected in contracts.items():
            with self.subTest(method=name):
                method = methods[name]
                # Remove only the reviewed additive dimmer branches. The complete
                # legacy remainder still has to match the original AST digest.
                if name == 'on_message':
                    start = next(i for i, n in enumerate(method.body) if isinstance(n, ast.Assign)
                                 and any(isinstance(t, ast.Name) and t.id == 'mb' for t in n.targets))
                    self.assertEqual(ast.unparse(method.body[start+1].test), 'mb')
                    del method.body[start:start+2]
                elif name == '_send_light':
                    self.assertEqual(ast.unparse(method.body[1].test), "action not in ('ON', 'OFF')")
                    self.assertEqual(ast.unparse(method.body[2].test), 'self.light_is_dimmer(dev_id)')
                    del method.body[1:3]
                elif name == '_state_routes':
                    self.assertIsInstance(method.body[-2], ast.For)
                    self.assertEqual(ast.unparse(method.body[-2].body[0].test), 'self.light_is_dimmer(key)')
                    del method.body[-2]
                elif name == 'publish_light_discovery':
                    call = next(n for n in ast.walk(method) if isinstance(n, ast.Call)
                                and isinstance(n.func, ast.Name) and n.func.id == 'light_payload')
                    self.assertEqual([k.arg for k in call.keywords], ['dimmable'])
                    call.keywords = []
                digest = hashlib.sha256(ast.dump(method,include_attributes=False).encode()).hexdigest()
                self.assertEqual(digest, expected)
