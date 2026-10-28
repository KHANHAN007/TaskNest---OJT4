package vn.tasknest.identityservice.api.controller;

import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import vn.tasknest.identityservice.repository.UserRepository;

/** Service-to-service only: Gateway does not route /internal. No email, credentials or private bio. */
@RestController
public class InternalDirectoryController {
    private final UserRepository users;
    public InternalDirectoryController(UserRepository users) { this.users = users; }
    @GetMapping("/internal/identity/profiles")
    public List<DisplayUser> lookup(@RequestParam String ids) {
        List<String> batch = Arrays.asList(ids.split(",",-1));
        if (batch.size()>100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        for (String id : batch) {
            try { if (!UUID.fromString(id).toString().equals(id)) throw new IllegalArgumentException(); }
            catch (IllegalArgumentException ex) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST); }
        }
        return users.findAllById(batch).stream().map(user -> new DisplayUser(user.getId(),user.getFullName())).toList();
    }
    public record DisplayUser(String id, String fullName) {}
}
